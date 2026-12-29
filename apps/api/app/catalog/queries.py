from collections.abc import Sequence
from typing import Any
from uuid import UUID

from sqlalchemy import ColumnElement, Row, and_, func, or_, select
from sqlalchemy.ext.asyncio import AsyncConnection

from app.catalog.contracts import (
    DestinationRef,
    ItineraryStop,
    PackageDetail,
    PackagePage,
    PackageQuery,
    PackageSummary,
    Photo,
    Price,
)
from app.db.models import (
    ItineraryDay,
    Media,
    Package,
    PackageCategory,
    PackageCategoryLink,
    PackageMedia,
)
from app.destinations.models import City, Country
from app.destinations.rules import visible


def visible_package(samples: bool) -> ColumnElement[bool]:
    """A package shows only while its country, and its city if it has one, can be shown."""
    rules = [
        Package.status == "published",
        Package.published_at <= func.now(),
        visible(Country, samples),
        or_(Package.city_id.is_(None), visible(City, samples)),
    ]
    if not samples:
        rules.append(Package.source != "sample")
    return and_(*rules)


SUMMARY = (
    Package.id,
    Package.slug,
    Package.title,
    Package.duration_days,
    Package.style,
    Package.source,
    Package.featured,
    Package.inclusions,
    Package.starting_price_minor,
    Package.currency,
    Package.price_basis,
    Package.valid_until,
    Package.verified_at,
    (Package.valid_until > func.now()).label("price_current"),
    Country.slug.label("country_slug"),
    Country.name.label("country_name"),
    City.slug.label("city_slug"),
    City.name.label("city_name"),
)


def _joined(*columns: Any) -> Any:
    return (
        select(*SUMMARY, *columns)
        .join(Country, Package.country_id == Country.id)
        .outerjoin(City, Package.city_id == City.id)
    )


def _price(row: Row[Any]) -> Price | None:
    if not row.price_current:
        return None
    return Price(
        amount_minor=row.starting_price_minor,
        currency=row.currency,
        basis=row.price_basis,
        valid_until=row.valid_until,
        verified_at=row.verified_at,
    )


def _place(row: Row[Any]) -> DestinationRef:
    path = f"/destinations/{row.country_slug}"
    if row.city_slug:
        return DestinationRef(
            name=row.city_name, country=row.country_name, path=f"{path}/{row.city_slug}"
        )
    return DestinationRef(name=row.country_name, country=row.country_name, path=path)


async def _photos(conn: AsyncConnection, ids: Sequence[UUID]) -> dict[UUID, list[Photo]]:
    rows = await conn.execute(
        select(PackageMedia.package_id, Media.storage_key, Media.alt_text)
        .join(Media, PackageMedia.media_id == Media.id)
        .where(PackageMedia.package_id.in_(ids), Media.status == "active")
        .order_by(PackageMedia.package_id, PackageMedia.sort_order)
    )
    photos: dict[UUID, list[Photo]] = {}
    for row in rows:
        photos.setdefault(row.package_id, []).append(Photo(key=row.storage_key, alt=row.alt_text))
    return photos


async def _days(conn: AsyncConnection, ids: Sequence[UUID]) -> dict[UUID, list[ItineraryStop]]:
    rows = await conn.execute(
        select(ItineraryDay)
        .where(ItineraryDay.package_id.in_(ids))
        .order_by(ItineraryDay.package_id, ItineraryDay.day_number)
    )
    days: dict[UUID, list[ItineraryStop]] = {}
    for row in rows:
        days.setdefault(row.package_id, []).append(
            ItineraryStop(
                day=row.day_number,
                title=row.title,
                description=row.description,
                location=row.location,
                activities=list(row.activities or []),
                optional_activities=list(row.optional_activities or []),
                meals=row.meals,
                accommodation=row.accommodation,
            )
        )
    return days


async def _categories(conn: AsyncConnection, ids: Sequence[UUID]) -> dict[UUID, list[str]]:
    rows = await conn.execute(
        select(PackageCategoryLink.package_id, PackageCategory.slug)
        .join(PackageCategory, PackageCategory.id == PackageCategoryLink.category_id)
        .where(PackageCategoryLink.package_id.in_(ids))
        .order_by(PackageCategory.slug)
    )
    found: dict[UUID, list[str]] = {}
    for row in rows:
        found.setdefault(row.package_id, []).append(row.slug)
    return found


async def _summaries(conn: AsyncConnection, rows: Sequence[Row[Any]]) -> list[PackageSummary]:
    ids = [row.id for row in rows]
    photos = await _photos(conn, ids) if ids else {}
    days = await _days(conn, ids) if ids else {}
    categories = await _categories(conn, ids) if ids else {}
    return [
        PackageSummary(
            slug=row.slug,
            title=row.title,
            destination=_place(row),
            duration_days=row.duration_days,
            style=row.style,
            stops=[stop.title for stop in days.get(row.id, [])],
            photo=next(iter(photos.get(row.id, [])), None),
            photos=photos.get(row.id, []),
            inclusions=list(row.inclusions or []),
            price=_price(row),
            source=row.source,
            categories=categories.get(row.id, []),
            featured=bool(row.featured),
        )
        for row in rows
    ]


def _package_rules(query: PackageQuery, samples: bool) -> list[ColumnElement[bool]]:
    rules = [visible_package(samples)]
    if query.country:
        rules.append(Country.slug == query.country)
    if query.style:
        rules.append(Package.style == query.style)
    if query.category:
        rules.append(
            Package.id.in_(
                select(PackageCategoryLink.package_id)
                .join(PackageCategory, PackageCategory.id == PackageCategoryLink.category_id)
                .where(PackageCategory.slug == query.category)
            )
        )
    if query.featured:
        rules.append(Package.featured.is_(True))
    if query.q:
        needle = query.q.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
        rules.append(Package.title.ilike(f"%{needle}%", escape="\\"))
    if query.min_days:
        rules.append(Package.duration_days >= query.min_days)
    if query.max_days:
        rules.append(Package.duration_days <= query.max_days)
    priced = and_(
        Package.starting_price_minor.is_not(None),
        Package.valid_until > func.now(),
    )
    if query.min_price:
        rules.extend((priced, Package.starting_price_minor >= query.min_price))
    if query.max_price:
        rules.extend((priced, Package.starting_price_minor <= query.max_price))
    return rules


def _order(query: PackageQuery) -> tuple[object, ...]:
    if query.sort == "title":
        return (Package.title,)
    if query.sort == "duration":
        return (Package.duration_days, Package.title)
    return (Package.rank, Package.title)


async def packages(
    conn: AsyncConnection,
    query: PackageQuery,
    samples: bool,
    *where: ColumnElement[bool],
) -> PackagePage:
    rules = [*_package_rules(query, samples), *where]
    joined = _joined()
    total = await conn.scalar(select(func.count()).select_from(joined.where(*rules).subquery()))
    priced = await conn.scalar(
        select(func.count()).select_from(
            joined.where(*rules, Package.valid_until > func.now()).subquery()
        )
    )
    rows = await conn.execute(
        joined.where(*rules).order_by(*_order(query)).offset(query.offset).limit(query.limit)
    )
    return PackagePage(
        items=await _summaries(conn, rows.all()),
        total=total or 0,
        offset=query.offset,
        limit=query.limit,
        priced=bool(priced),
    )


async def package(conn: AsyncConnection, slug: str, samples: bool) -> PackageDetail | None:
    row = (
        await conn.execute(
            _joined(
                Package.overview,
                Package.exclusions,
                Package.duration_nights,
                Package.short_description,
                Package.start_place,
                Package.end_place,
                Package.route,
                Package.highlights,
                Package.interests,
                Package.accommodation,
                Package.meals,
                Package.transport,
                Package.optional_activities,
                Package.seasonal,
                Package.faqs,
            ).where(Package.slug == slug, visible_package(samples))
        )
    ).first()
    if row is None:
        return None
    (summary,) = await _summaries(conn, [row])
    days = await _days(conn, [row.id])
    return PackageDetail(
        **summary.model_dump(),
        overview=row.overview,
        itinerary=days.get(row.id, []),
        exclusions=row.exclusions,
        duration_nights=row.duration_nights,
        short_description=row.short_description,
        start_place=row.start_place,
        end_place=row.end_place,
        route=row.route,
        highlights=list(row.highlights or []),
        interests=list(row.interests or []),
        accommodation=row.accommodation,
        meals=row.meals,
        transport=row.transport,
        optional_activities=list(row.optional_activities or []),
        seasonal=row.seasonal,
        faqs=list(row.faqs or []),
    )
