"""Read queries for the destination catalogue. Every list is bounded."""

from collections import Counter
from collections.abc import Sequence
from typing import Any, Literal
from uuid import UUID

from sqlalchemy import ColumnElement, Row, Select, exists, func, or_, select, true, union
from sqlalchemy.ext.asyncio import AsyncConnection

from app.catalog import queries as catalog
from app.catalog.contracts import PackageQuery, Photo
from app.db.models import Media, Package
from app.destinations import contracts as out
from app.destinations.models import (
    SECTIONS,
    Airport,
    Attraction,
    Category,
    CategoryLink,
    City,
    Continent,
    Country,
    Faq,
    Guide,
    Itinerary,
    ItineraryStop,
    Office,
    PlaceMedia,
    Region,
    Source,
)
from app.destinations.rules import fold, visible
from app.flights.airports import AIRPORTS

Owner = Literal["country", "city", "attraction"]
ROOT = "/destinations"
KINDS: tuple[Owner, ...] = ("country", "city", "attraction")


def region_path(slug: str) -> str:
    return f"{ROOT}/region/{slug}"


def _path(kind: Owner, row: Row[Any]) -> str:
    if kind == "country":
        return f"{ROOT}/{row.slug}"
    if kind == "city":
        return f"{ROOT}/{row.country_slug}/{row.slug}"
    return f"{ROOT}/{row.country_slug}/{row.city_slug}/{row.slug}"


def _context(kind: Owner, row: Row[Any]) -> str:
    if kind == "country":
        return str(row.region or row.continent)
    if kind == "city":
        return str(row.country_name)
    return f"{row.city_name}, {row.country_name}"


def _countries(preview: bool) -> Select[Any]:
    return (
        select(
            Country.id,
            Country.slug,
            Country.name,
            Country.summary,
            Country.status,
            Country.rank,
            Continent.name.label("continent"),
            Region.name.label("region"),
        )
        .join(Continent, Country.continent_id == Continent.id)
        .outerjoin(Region, Country.region_id == Region.id)
        .where(visible(Country, preview))
    )


def _cities(preview: bool) -> Select[Any]:
    return (
        select(
            City.id,
            City.slug,
            City.name,
            City.summary,
            City.status,
            City.rank,
            Country.slug.label("country_slug"),
            Country.name.label("country_name"),
        )
        .join(Country, City.country_id == Country.id)
        .where(visible(City, preview), visible(Country, preview))
    )


def _attractions(preview: bool) -> Select[Any]:
    return (
        select(
            Attraction.id,
            Attraction.slug,
            Attraction.name,
            Attraction.summary,
            Attraction.status,
            Attraction.rank,
            City.slug.label("city_slug"),
            City.name.label("city_name"),
            Country.slug.label("country_slug"),
            Country.name.label("country_name"),
        )
        .join(City, Attraction.city_id == City.id)
        .join(Country, City.country_id == Country.id)
        .where(visible(Attraction, preview), visible(City, preview), visible(Country, preview))
    )


SELECTS = {"country": _countries, "city": _cities, "attraction": _attractions}
MODELS: dict[Owner, type[Country] | type[City] | type[Attraction]] = {
    "country": Country,
    "city": City,
    "attraction": Attraction,
}


async def _heroes(conn: AsyncConnection, owner: Owner, ids: Sequence[UUID]) -> dict[UUID, Photo]:
    if not ids:
        return {}
    column = getattr(PlaceMedia, f"{owner}_id")
    rows = await conn.execute(
        select(column.label("owner"), Media.storage_key, Media.alt_text)
        .join(Media, PlaceMedia.media_id == Media.id)
        .where(column.in_(ids), Media.status == "active")
        .order_by(column, PlaceMedia.role != "hero", PlaceMedia.sort_order)
    )
    photos: dict[UUID, Photo] = {}
    for row in rows:
        photos.setdefault(row.owner, Photo(key=row.storage_key, alt=row.alt_text))
    return photos


async def _tags(conn: AsyncConnection, owner: Owner, ids: Sequence[UUID]) -> dict[UUID, list[str]]:
    if not ids:
        return {}
    column = getattr(CategoryLink, f"{owner}_id")
    rows = await conn.execute(
        select(column.label("owner"), Category.slug)
        .join(Category, CategoryLink.category_id == Category.id)
        .where(column.in_(ids))
        .order_by(column, CategoryLink.rank)
    )
    tags: dict[UUID, list[str]] = {}
    for row in rows:
        tags.setdefault(row.owner, []).append(row.slug)
    return tags


async def _cards(conn: AsyncConnection, kind: Owner, rows: Sequence[Row[Any]]) -> list[out.Card]:
    ids = [row.id for row in rows]
    photos = await _heroes(conn, kind, ids)
    tags = await _tags(conn, kind, ids)
    return [
        out.Card(
            kind=kind,
            slug=row.slug,
            name=row.name,
            path=_path(kind, row),
            context=_context(kind, row),
            summary=row.summary,
            photo=photos.get(row.id),
            categories=tags.get(row.id, []),
            review=row.status != "published",
        )
        for row in rows
    ]


async def _list(conn: AsyncConnection, kind: Owner, stmt: Select[Any]) -> list[out.Card]:
    return await _cards(conn, kind, (await conn.execute(stmt)).all())


def _in_category(slug: str, preview: bool) -> ColumnElement[bool]:
    """Countries tagged with the interest themselves or through one of their visible cities."""
    direct = (
        select(CategoryLink.country_id)
        .join(Category, CategoryLink.category_id == Category.id)
        .where(Category.slug == slug, CategoryLink.country_id.is_not(None))
    )
    cities = (
        select(City.country_id)
        .join(CategoryLink, CategoryLink.city_id == City.id)
        .join(Category, CategoryLink.category_id == Category.id)
        .where(Category.slug == slug, visible(City, preview))
    )
    return Country.id.in_(union(direct, cities))


def _tagged(owner: Owner, slug: str) -> ColumnElement[bool]:
    column = getattr(CategoryLink, f"{owner}_id")
    linked = (
        select(column)
        .join(Category, CategoryLink.category_id == Category.id)
        .where(Category.slug == slug)
    )
    return MODELS[owner].id.in_(linked)


async def continents(conn: AsyncConnection, preview: bool) -> list[out.ContinentGroup]:
    places = (
        await conn.execute(
            select(Country.continent_id, Country.region_id).where(visible(Country, preview))
        )
    ).all()
    by_continent = Counter(row.continent_id for row in places)
    by_region = Counter(row.region_id for row in places if row.region_id)
    regions: dict[UUID, list[out.RegionCount]] = {}
    for row in await conn.execute(select(Region).order_by(Region.rank, Region.name)):
        regions.setdefault(row.continent_id, []).append(
            out.RegionCount(
                slug=row.slug,
                name=row.name,
                summary=row.summary,
                path=region_path(row.slug),
                count=by_region[row.id],
            )
        )
    return [
        out.ContinentGroup(
            slug=row.slug,
            name=row.name,
            path=region_path(row.slug),
            count=by_continent[row.id],
            regions=regions.get(row.id, []),
        )
        for row in await conn.execute(select(Continent).order_by(Continent.rank, Continent.name))
    ]


async def region(conn: AsyncConnection, slug: str, preview: bool) -> out.RegionDetail | None:
    """A continent or a region. Their slugs never overlap (checked by the importer)."""
    found = (
        await conn.execute(
            select(
                Region.id,
                Region.slug,
                Region.name,
                Region.summary,
                Continent.slug.label("continent_slug"),
                Continent.name.label("continent_name"),
            )
            .join(Continent, Region.continent_id == Continent.id)
            .where(Region.slug == slug)
        )
    ).first()
    order = (Country.rank, Country.name)
    if found:
        countries = await _list(
            conn,
            "country",
            _countries(preview).where(Country.region_id == found.id).order_by(*order).limit(250),
        )
        continent = out.Link(
            slug=found.continent_slug,
            name=found.continent_name,
            path=region_path(found.continent_slug),
        )
        return out.RegionDetail(
            kind="region",
            slug=found.slug,
            name=found.name,
            summary=found.summary,
            continent=continent,
            countries=countries,
        )
    group = (
        await conn.execute(
            select(Continent.id, Continent.slug, Continent.name).where(Continent.slug == slug)
        )
    ).first()
    if group is None:
        return None
    countries = await _list(
        conn,
        "country",
        _countries(preview).where(Country.continent_id == group.id).order_by(*order).limit(250),
    )
    return out.RegionDetail(
        kind="continent",
        slug=group.slug,
        name=group.name,
        summary=None,
        continent=None,
        countries=countries,
    )


async def categories(conn: AsyncConnection, preview: bool) -> list[out.CategoryCount]:
    direct = (
        select(CategoryLink.category_id, CategoryLink.country_id.label("country"))
        .join(Country, CategoryLink.country_id == Country.id)
        .where(visible(Country, preview))
    )
    cities = (
        select(CategoryLink.category_id, City.country_id.label("country"))
        .join(City, CategoryLink.city_id == City.id)
        .join(Country, City.country_id == Country.id)
        .where(visible(City, preview), visible(Country, preview))
    )
    linked: Sequence[Row[Any]] = (await conn.execute(union(direct, cities))).all()
    counts = Counter(row.category_id for row in linked)
    rows = await conn.execute(select(Category).order_by(Category.rank, Category.name))
    return [
        out.CategoryCount(slug=row.slug, name=row.name, summary=row.summary, count=counts[row.id])
        for row in rows
    ]


async def countries(conn: AsyncConnection, query: out.CountryQuery, preview: bool) -> out.CardPage:
    rules: list[ColumnElement[bool]] = []
    if query.q:
        term = fold(query.q)
        city = select(City.id).where(
            City.country_id == Country.id,
            City.search_text.contains(term, autoescape=True),
            visible(City, preview),
        )
        rules.append(or_(Country.search_text.contains(term, autoescape=True), exists(city)))
    if query.continent:
        rules.append(Continent.slug == query.continent)
    if query.region:
        rules.append(Region.slug == query.region)
    if query.category:
        rules.append(_in_category(query.category, preview))
    if query.featured:
        rules.append(Country.featured.is_(True))
    if query.holidays:
        holiday = (
            select(Package.id)
            .outerjoin(City, Package.city_id == City.id)
            .where(Package.country_id == Country.id, catalog.visible_package(preview))
        )
        rules.append(exists(holiday))
    stmt = _countries(preview).where(*rules)
    total = await conn.scalar(select(func.count()).select_from(stmt.subquery()))
    rows = await conn.execute(
        stmt.order_by(Country.rank, Country.name).offset(query.offset).limit(query.limit)
    )
    return out.CardPage(
        items=await _cards(conn, "country", rows.all()),
        total=total or 0,
        offset=query.offset,
        limit=query.limit,
    )


async def search(conn: AsyncConnection, query: out.SearchQuery, preview: bool) -> out.CardPage:
    term = fold(query.q)
    found: list[tuple[bool, int, int, str, Owner, Row[Any]]] = []
    for order, kind in enumerate(KINDS):
        model = MODELS[kind]
        stmt = (
            SELECTS[kind](preview)
            .add_columns(model.search_text.startswith(term, autoescape=True).label("prefix"))
            .where(model.search_text.contains(term, autoescape=True))
            .order_by(model.rank, model.name)
            .limit(100)
        )
        for row in await conn.execute(stmt):
            found.append((not row.prefix, order, row.rank, row.name, kind, row))
    found.sort(key=lambda item: item[:4])
    page = found[query.offset : query.offset + query.limit]
    cards: dict[UUID, out.Card] = {}
    for kind in KINDS:
        rows = [item[5] for item in page if item[4] == kind]
        cards.update(
            (card_row.id, card)
            for card_row, card in zip(rows, await _cards(conn, kind, rows), strict=True)
        )
    return out.CardPage(
        items=[cards[item[5].id] for item in page],
        total=len(found),
        offset=query.offset,
        limit=query.limit,
    )


async def featured(
    conn: AsyncConnection, query: out.FeaturedQuery, preview: bool
) -> list[out.Card]:
    picks: list[tuple[int, str, out.Card]] = []
    for kind in ("country", "city"):
        model = MODELS[kind]
        stmt = SELECTS[kind](preview).where(model.featured.is_(True))
        if query.category:
            stmt = stmt.where(_tagged(kind, query.category))
        rows = (await conn.execute(stmt.order_by(model.rank, model.name).limit(query.limit))).all()
        cards = await _cards(conn, kind, rows)
        picks += [(row.rank, row.name, card) for row, card in zip(rows, cards, strict=True)]
    picks.sort(key=lambda item: item[:2])
    return [card for *_, card in picks[: query.limit]]


async def _gallery(conn: AsyncConnection, owner: Owner, place: UUID) -> list[out.GalleryPhoto]:
    column = getattr(PlaceMedia, f"{owner}_id")
    rows = await conn.execute(
        select(
            Media.storage_key,
            Media.alt_text,
            Media.source,
            Media.licence,
            Media.creator,
            PlaceMedia.role,
            PlaceMedia.caption,
            PlaceMedia.focal_x,
            PlaceMedia.focal_y,
        )
        .join(Media, PlaceMedia.media_id == Media.id)
        .where(column == place, Media.status == "active")
        .order_by(PlaceMedia.role != "hero", PlaceMedia.sort_order)
        .limit(24)
    )
    return [
        out.GalleryPhoto(
            key=row.storage_key,
            alt=row.alt_text,
            role=row.role,
            caption=row.caption,
            creator=row.creator,
            licence=row.licence,
            source=row.source,
            focal_x=row.focal_x,
            focal_y=row.focal_y,
        )
        for row in rows
    ]


async def _categories(conn: AsyncConnection, owner: Owner, place: UUID) -> list[out.Category]:
    column = getattr(CategoryLink, f"{owner}_id")
    rows = await conn.execute(
        select(Category.slug, Category.name, Category.summary)
        .join(CategoryLink, CategoryLink.category_id == Category.id)
        .where(column == place)
        .order_by(CategoryLink.rank)
    )
    return [out.Category(slug=row.slug, name=row.name, summary=row.summary) for row in rows]


async def _guides(
    conn: AsyncConnection, owner: Owner, place: UUID, preview: bool
) -> list[out.Guide]:
    column = getattr(Guide, f"{owner}_id")
    rows = await conn.execute(
        select(Guide).where(column == place, Guide.locale == "en", visible(Guide, preview))
    )
    guides = [
        out.Guide(
            section=row.section,
            heading=row.heading,
            body=row.body,
            audience=row.audience,
            last_verified_at=row.last_verified_at,
        )
        for row in rows
    ]
    return sorted(guides, key=lambda guide: SECTIONS.index(guide.section))


async def _faqs(conn: AsyncConnection, owner: Owner, place: UUID, preview: bool) -> list[out.Faq]:
    column = getattr(Faq, f"{owner}_id")
    rows = await conn.execute(
        select(Faq.question, Faq.answer)
        .where(column == place, Faq.locale == "en", visible(Faq, preview))
        .order_by(Faq.rank, Faq.created_at)
        .limit(20)
    )
    return [out.Faq(question=row.question, answer=row.answer) for row in rows]


async def _itineraries(
    conn: AsyncConnection, owner: Literal["country", "city"], place: UUID, preview: bool
) -> list[out.Itinerary]:
    column = getattr(Itinerary, f"{owner}_id")
    rows = (
        await conn.execute(
            select(Itinerary)
            .where(column == place, Itinerary.locale == "en", visible(Itinerary, preview))
            .order_by(Itinerary.rank, Itinerary.title)
            .limit(6)
        )
    ).all()
    days: dict[UUID, list[out.ItineraryDay]] = {}
    if rows:
        stops = await conn.execute(
            select(ItineraryStop)
            .where(ItineraryStop.itinerary_id.in_([row.id for row in rows]))
            .order_by(ItineraryStop.itinerary_id, ItineraryStop.day_number)
        )
        for stop in stops:
            days.setdefault(stop.itinerary_id, []).append(
                out.ItineraryDay(
                    day=stop.day_number, title=stop.title, description=stop.description
                )
            )
    return [
        out.Itinerary(
            slug=row.slug,
            title=row.title,
            summary=row.summary,
            duration_days=row.duration_days,
            days=days.get(row.id, []),
        )
        for row in rows
    ]


async def _sources(conn: AsyncConnection, subject: str, place: UUID) -> list[out.Reference]:
    rows = await conn.execute(
        select(Source)
        .where(Source.subject_type == subject, Source.subject_id == place)
        .order_by(Source.rank, Source.organization)
        .limit(20)
    )
    return [
        out.Reference(
            kind=row.kind,
            organization=row.organization,
            title=row.title,
            url=row.url,
            checked_on=row.checked_on,
        )
        for row in rows
    ]


async def _airports(
    conn: AsyncConnection, where: ColumnElement[bool], preview: bool
) -> list[out.ArrivalAirport]:
    checked = true() if preview else Airport.last_verified_at.is_not(None)
    rows = await conn.execute(
        select(Airport.iata, Airport.name, City.name.label("city"))
        .outerjoin(City, Airport.city_id == City.id)
        .where(where, checked)
        .order_by(City.rank.nulls_first(), Airport.rank, Airport.iata)
        .limit(24)
    )
    return [
        out.ArrivalAirport(
            iata=row.iata, name=row.name, city=row.city, flights=row.iata in AIRPORTS
        )
        for row in rows
    ]


async def _offices(
    conn: AsyncConnection, preview: bool, *where: ColumnElement[bool]
) -> list[out.Office]:
    rows = await conn.execute(
        select(
            Office,
            Country.name.label("country_name"),
            Country.iso2,
            Country.slug.label("country_slug"),
            visible(Country, preview).label("country_visible"),
        )
        .join(Country, Office.country_id == Country.id)
        .where(visible(Office, preview), *where)
        .order_by(Office.rank, Country.name)
        .limit(50)
    )
    return [
        out.Office(
            operator="FastMyTrip",
            country=row.country_name,
            iso2=row.iso2,
            path=f"{ROOT}/{row.country_slug}" if row.country_visible else None,
            city=row.city,
            name=row.name,
            address=row.address,
            phone=row.phone,
            email=row.email,
            hours=row.hours,
            languages=row.languages,
            contact_verified_at=row.contact_verified_at,
            last_verified_at=row.last_verified_at,
        )
        for row in rows
    ]


async def offices(conn: AsyncConnection, preview: bool) -> list[out.Office]:
    return await _offices(conn, preview)


async def _detail(
    conn: AsyncConnection,
    owner: Owner,
    row: Row[Any],
    introduction: str | None,
    preview: bool,
) -> dict[str, Any]:
    gallery = await _gallery(conn, owner, row.id)
    hero = next((photo for photo in gallery if photo.role == "hero"), None)
    return {
        "slug": row.slug,
        "name": row.name,
        "path": _path(owner, row),
        "summary": row.summary,
        "introduction": introduction,
        "review": row.status != "published",
        "photo": Photo(key=hero.key, alt=hero.alt) if hero else None,
        "gallery": gallery,
        "categories": await _categories(conn, owner, row.id),
        "guides": await _guides(conn, owner, row.id, preview),
        "faqs": await _faqs(conn, owner, row.id, preview),
        "sources": await _sources(conn, owner, row.id),
        "seo_title": row.seo_title,
        "seo_description": row.seo_description,
        "published_at": row.published_at,
        "last_verified_at": row.last_verified_at,
        "updated_at": row.updated_at,
    }


async def country(conn: AsyncConnection, slug: str, preview: bool) -> out.CountryDetail | None:
    row = (
        await conn.execute(
            select(
                Country,
                Continent.slug.label("continent_slug"),
                Continent.name.label("continent_name"),
                Region.slug.label("region_slug"),
                Region.name.label("region_name"),
            )
            .join(Continent, Country.continent_id == Continent.id)
            .outerjoin(Region, Country.region_id == Region.id)
            .where(Country.slug == slug, visible(Country, preview))
        )
    ).first()
    if row is None:
        return None
    group = (
        Country.region_id == row.region_id
        if row.region_id
        else Country.continent_id == row.continent_id
    )
    region_link = (
        out.Link(slug=row.region_slug, name=row.region_name, path=region_path(row.region_slug))
        if row.region_slug
        else None
    )
    packages = await catalog.packages(conn, PackageQuery(country=row.slug, limit=24), preview)
    return out.CountryDetail(
        **await _detail(conn, "country", row, row.introduction, preview),
        iso2=row.iso2,
        continent=out.Link(
            slug=row.continent_slug,
            name=row.continent_name,
            path=region_path(row.continent_slug),
        ),
        region=region_link,
        facts=out.Facts(
            capital=row.capital,
            currencies=row.currencies,
            languages=row.languages,
            time_zones=row.time_zones,
        ),
        airports=await _airports(conn, Airport.country_id == row.id, preview),
        cities=await _list(
            conn,
            "city",
            _cities(preview)
            .where(City.country_id == row.id)
            .order_by(City.rank, City.name)
            .limit(48),
        ),
        attractions=await _list(
            conn,
            "attraction",
            _attractions(preview)
            .where(City.country_id == row.id)
            .order_by(Attraction.rank, Attraction.name)
            .limit(12),
        ),
        itineraries=await _itineraries(conn, "country", row.id, preview),
        related=await _list(
            conn,
            "country",
            _countries(preview)
            .where(group, Country.id != row.id)
            .order_by(Country.featured.desc(), Country.rank, Country.name)
            .limit(4),
        ),
        offices=await _offices(conn, preview, Office.country_id == row.id),
        packages=packages.items,
    )


async def city(
    conn: AsyncConnection, country_slug: str, slug: str, preview: bool
) -> out.CityDetail | None:
    row = (
        await conn.execute(
            select(
                City,
                Country.slug.label("country_slug"),
                Country.name.label("country_name"),
            )
            .join(Country, City.country_id == Country.id)
            .where(
                Country.slug == country_slug,
                City.slug == slug,
                visible(City, preview),
                visible(Country, preview),
            )
        )
    ).first()
    if row is None:
        return None
    packages = await catalog.packages(
        conn, PackageQuery(country=country_slug, limit=24), preview, Package.city_id == row.id
    )
    return out.CityDetail(
        **await _detail(conn, "city", row, row.introduction, preview),
        kind=row.kind,
        country=out.Link(
            slug=row.country_slug, name=row.country_name, path=f"{ROOT}/{row.country_slug}"
        ),
        airports=await _airports(conn, Airport.city_id == row.id, preview),
        attractions=await _list(
            conn,
            "attraction",
            _attractions(preview)
            .where(Attraction.city_id == row.id)
            .order_by(Attraction.rank, Attraction.name)
            .limit(48),
        ),
        itineraries=await _itineraries(conn, "city", row.id, preview),
        related=await _list(
            conn,
            "city",
            _cities(preview)
            .where(City.country_id == row.country_id, City.id != row.id)
            .order_by(City.featured.desc(), City.rank, City.name)
            .limit(4),
        ),
        packages=packages.items,
    )


async def attraction(
    conn: AsyncConnection, country_slug: str, city_slug: str, slug: str, preview: bool
) -> out.AttractionDetail | None:
    row = (
        await conn.execute(
            select(
                Attraction,
                City.slug.label("city_slug"),
                City.name.label("city_name"),
                Country.slug.label("country_slug"),
                Country.name.label("country_name"),
            )
            .join(City, Attraction.city_id == City.id)
            .join(Country, City.country_id == Country.id)
            .where(
                Country.slug == country_slug,
                City.slug == city_slug,
                Attraction.slug == slug,
                visible(Attraction, preview),
                visible(City, preview),
                visible(Country, preview),
            )
        )
    ).first()
    if row is None:
        return None
    visitor = (
        out.Visitor(
            opening_hours=row.opening_hours,
            entry_fees=row.entry_fees,
            verified_at=row.visitor_verified_at,
        )
        if row.visitor_verified_at and (row.opening_hours or row.entry_fees)
        else None
    )
    country_path = f"{ROOT}/{row.country_slug}"
    return out.AttractionDetail(
        **await _detail(conn, "attraction", row, row.description, preview),
        country=out.Link(slug=row.country_slug, name=row.country_name, path=country_path),
        city=out.Link(
            slug=row.city_slug, name=row.city_name, path=f"{country_path}/{row.city_slug}"
        ),
        official_url=row.official_url,
        visitor=visitor,
        nearby=await _list(
            conn,
            "attraction",
            _attractions(preview)
            .where(Attraction.city_id == row.city_id, Attraction.id != row.id)
            .order_by(Attraction.rank, Attraction.name)
            .limit(4),
        ),
    )


async def cities(
    conn: AsyncConnection, country_slug: str, query: out.PageQuery, preview: bool
) -> out.CardPage | None:
    exists_row = await conn.scalar(
        select(Country.id).where(Country.slug == country_slug, visible(Country, preview))
    )
    if exists_row is None:
        return None
    stmt = _cities(preview).where(City.country_id == exists_row)
    total = await conn.scalar(select(func.count()).select_from(stmt.subquery()))
    rows = await conn.execute(
        stmt.order_by(City.rank, City.name).offset(query.offset).limit(query.limit)
    )
    return out.CardPage(
        items=await _cards(conn, "city", rows.all()),
        total=total or 0,
        offset=query.offset,
        limit=query.limit,
    )
