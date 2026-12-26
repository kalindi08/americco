"""Staff destination review. Public preview rules stay unchanged."""

from datetime import UTC, datetime
from typing import NamedTuple
from uuid import UUID, uuid4

from sqlalchemy import func, insert, or_, select, update
from sqlalchemy.ext.asyncio import AsyncConnection, AsyncEngine
from starlette.exceptions import HTTPException

from app.admin.contracts import (
    AdminAttractionDetail,
    AdminAttractionPage,
    AdminAttractionSummary,
    AdminCityDetail,
    AdminCityPage,
    AdminCitySummary,
    AdminCountryDetail,
    AdminCountryPage,
    AdminCountrySummary,
    AdminSource,
    AttractionPatch,
    CityPatch,
    CountryPatch,
    CountryQuery,
)
from app.auth.service import Actor, audit
from app.destinations.models import Attraction, City, Country, Region, Revision, Source


async def _region_name(conn: AsyncConnection, region_id: object) -> str | None:
    if region_id is None:
        return None
    return await conn.scalar(select(Region.name).where(Region.id == region_id))


async def list_countries(engine: AsyncEngine, query: CountryQuery) -> AdminCountryPage:
    async with engine.connect() as conn:
        stmt = (
            select(
                Country.slug,
                Country.name,
                Country.status,
                Country.featured,
                Country.last_verified_at,
                Region.name.label("region"),
            )
            .outerjoin(Region, Country.region_id == Region.id)
            .order_by(Country.rank, Country.name)
        )
        if query.status:
            stmt = stmt.where(Country.status == query.status)
        if query.slug:
            stmt = stmt.where(Country.slug == query.slug)
        if query.q:
            needle = f"%{query.q.strip()}%"
            stmt = stmt.where(or_(Country.name.ilike(needle), Country.slug.ilike(needle)))
        rows = (await conn.execute(stmt)).all()
        items = [
            AdminCountrySummary(
                slug=row.slug,
                name=row.name,
                status=row.status,
                region=row.region,
                featured=row.featured,
                last_verified_at=row.last_verified_at,
            )
            for row in rows
        ]
        return AdminCountryPage(items=items, total=len(items))


async def get_country(engine: AsyncEngine, slug: str) -> AdminCountryDetail:
    async with engine.connect() as conn:
        row = (
            await conn.execute(
                select(
                    Country.id,
                    Country.slug,
                    Country.name,
                    Country.status,
                    Country.featured,
                    Country.last_verified_at,
                    Country.region_id,
                    Country.iso2,
                    Country.capital,
                    Country.summary,
                    Country.introduction,
                    Country.seo_title,
                    Country.seo_description,
                ).where(Country.slug == slug)
            )
        ).first()
        if row is None:
            raise HTTPException(404)
        sources = (
            await conn.execute(
                select(Source.organization, Source.kind, Source.url, Source.checked_on)
                .where(Source.subject_type == "country", Source.subject_id == row.id)
                .order_by(Source.rank, Source.organization)
            )
        ).all()
        return AdminCountryDetail(
            slug=row.slug,
            name=row.name,
            status=row.status,
            region=await _region_name(conn, row.region_id),
            featured=row.featured,
            last_verified_at=row.last_verified_at,
            iso2=row.iso2,
            capital=row.capital,
            summary=row.summary,
            introduction=row.introduction,
            seo_title=row.seo_title,
            seo_description=row.seo_description,
            sources=[
                AdminSource(
                    organization=source.organization,
                    kind=source.kind,
                    url=source.url,
                    checked_on=source.checked_on.isoformat(),
                )
                for source in sources
            ],
        )


async def _snapshot(conn: AsyncConnection, country_id: object) -> dict[str, object]:
    row = (
        await conn.execute(
            select(
                Country.slug,
                Country.summary,
                Country.introduction,
                Country.seo_title,
                Country.seo_description,
                Country.featured,
                Country.status,
            ).where(Country.id == country_id)
        )
    ).one()
    return {
        "slug": row.slug,
        "summary": row.summary,
        "introduction": row.introduction,
        "seo_title": row.seo_title,
        "seo_description": row.seo_description,
        "featured": row.featured,
        "status": row.status,
    }


async def _revise(
    conn: AsyncConnection, actor: Actor, country_id: object, status: str, note: str
) -> None:
    await conn.execute(
        insert(Revision).values(
            id=uuid4(),
            subject_type="country",
            subject_id=country_id,
            status=status,
            snapshot=await _snapshot(conn, country_id),
            note=note,
            actor_id=actor.id,
        )
    )


async def patch_country(
    engine: AsyncEngine, actor: Actor, slug: str, change: CountryPatch
) -> AdminCountryDetail:
    async with engine.begin() as conn:
        country = (
            await conn.execute(select(Country.id, Country.status).where(Country.slug == slug))
        ).first()
        if country is None:
            raise HTTPException(404)
        values = change.model_dump(exclude_unset=True)
        if values:
            values["updated_at"] = datetime.now(UTC)
            await conn.execute(update(Country).where(Country.id == country.id).values(**values))
        await _revise(conn, actor, country.id, country.status, "country updated")
        await audit(conn, "country_updated", actor_id=actor.id, subject=slug)
    return await get_country(engine, slug)


async def set_published(
    engine: AsyncEngine, actor: Actor, slug: str, published: bool
) -> AdminCountryDetail:
    async with engine.begin() as conn:
        country = (
            await conn.execute(
                select(Country.id, Country.summary, Country.status).where(Country.slug == slug)
            )
        ).first()
        if country is None:
            raise HTTPException(404)
        if published:
            sources = await conn.scalar(
                select(func.count())
                .select_from(Source)
                .where(Source.subject_type == "country", Source.subject_id == country.id)
            )
            if not country.summary or not sources:
                raise HTTPException(422)
            now = datetime.now(UTC)
            await conn.execute(
                update(Country)
                .where(Country.id == country.id)
                .values(
                    status="published",
                    published_at=now,
                    last_verified_at=now,
                    updated_at=now,
                )
            )
            await _revise(conn, actor, country.id, "published", "country published")
            await audit(conn, "country_published", actor_id=actor.id, subject=slug)
        else:
            now = datetime.now(UTC)
            await conn.execute(
                update(Country)
                .where(Country.id == country.id)
                .values(status="review", published_at=None, updated_at=now)
            )
            await _revise(conn, actor, country.id, "review", "country unpublished")
            await audit(conn, "country_unpublished", actor_id=actor.id, subject=slug)
    return await get_country(engine, slug)


async def _sources(
    conn: AsyncConnection, subject_type: str, subject_id: object
) -> list[AdminSource]:
    rows = (
        await conn.execute(
            select(Source.organization, Source.kind, Source.url, Source.checked_on)
            .where(Source.subject_type == subject_type, Source.subject_id == subject_id)
            .order_by(Source.rank, Source.organization)
        )
    ).all()
    return [
        AdminSource(
            organization=source.organization,
            kind=source.kind,
            url=source.url,
            checked_on=source.checked_on.isoformat(),
        )
        for source in rows
    ]


class PlaceRef(NamedTuple):
    id: UUID
    slug: str
    name: str


async def _country_row(conn: AsyncConnection, slug: str) -> PlaceRef:
    row = (
        await conn.execute(
            select(Country.id, Country.slug, Country.name).where(Country.slug == slug)
        )
    ).first()
    if row is None:
        raise HTTPException(404)
    return PlaceRef(row.id, row.slug, row.name)


async def list_cities(engine: AsyncEngine, country_slug: str) -> AdminCityPage:
    async with engine.connect() as conn:
        country = await _country_row(conn, country_slug)
        rows = (
            await conn.execute(
                select(
                    City.slug,
                    City.name,
                    City.status,
                    City.kind,
                    City.featured,
                    City.last_verified_at,
                )
                .where(City.country_id == country.id)
                .order_by(City.rank, City.name)
            )
        ).all()
        items = [
            AdminCitySummary(
                slug=row.slug,
                name=row.name,
                status=row.status,
                kind=row.kind,
                featured=row.featured,
                last_verified_at=row.last_verified_at,
            )
            for row in rows
        ]
        return AdminCityPage(items=items, total=len(items))


async def get_city(engine: AsyncEngine, country_slug: str, city_slug: str) -> AdminCityDetail:
    async with engine.connect() as conn:
        country = await _country_row(conn, country_slug)
        row = (
            await conn.execute(
                select(
                    City.id,
                    City.slug,
                    City.name,
                    City.status,
                    City.kind,
                    City.featured,
                    City.last_verified_at,
                    City.summary,
                    City.introduction,
                    City.seo_title,
                    City.seo_description,
                ).where(City.country_id == country.id, City.slug == city_slug)
            )
        ).first()
        if row is None:
            raise HTTPException(404)
        return AdminCityDetail(
            slug=row.slug,
            name=row.name,
            status=row.status,
            kind=row.kind,
            featured=row.featured,
            last_verified_at=row.last_verified_at,
            country=country.slug,
            country_name=country.name,
            summary=row.summary,
            introduction=row.introduction,
            seo_title=row.seo_title,
            seo_description=row.seo_description,
            sources=await _sources(conn, "city", row.id),
        )


async def _city_snapshot(conn: AsyncConnection, city_id: object) -> dict[str, object]:
    row = (
        await conn.execute(
            select(
                City.slug,
                City.summary,
                City.introduction,
                City.seo_title,
                City.seo_description,
                City.featured,
                City.status,
            ).where(City.id == city_id)
        )
    ).one()
    return {
        "slug": row.slug,
        "summary": row.summary,
        "introduction": row.introduction,
        "seo_title": row.seo_title,
        "seo_description": row.seo_description,
        "featured": row.featured,
        "status": row.status,
    }


async def patch_city(
    engine: AsyncEngine, actor: Actor, country_slug: str, city_slug: str, change: CityPatch
) -> AdminCityDetail:
    async with engine.begin() as conn:
        country = await _country_row(conn, country_slug)
        city = (
            await conn.execute(
                select(City.id, City.status).where(
                    City.country_id == country.id, City.slug == city_slug
                )
            )
        ).first()
        if city is None:
            raise HTTPException(404)
        values = change.model_dump(exclude_unset=True)
        if values:
            values["updated_at"] = datetime.now(UTC)
            await conn.execute(update(City).where(City.id == city.id).values(**values))
        await conn.execute(
            insert(Revision).values(
                id=uuid4(),
                subject_type="city",
                subject_id=city.id,
                status=city.status,
                snapshot=await _city_snapshot(conn, city.id),
                note="city updated",
                actor_id=actor.id,
            )
        )
        await audit(conn, "city_updated", actor_id=actor.id, subject=f"{country_slug}/{city_slug}")
    return await get_city(engine, country_slug, city_slug)


async def set_city_published(
    engine: AsyncEngine, actor: Actor, country_slug: str, city_slug: str, published: bool
) -> AdminCityDetail:
    async with engine.begin() as conn:
        country = await _country_row(conn, country_slug)
        city = (
            await conn.execute(
                select(City.id, City.summary).where(
                    City.country_id == country.id, City.slug == city_slug
                )
            )
        ).first()
        if city is None:
            raise HTTPException(404)
        now = datetime.now(UTC)
        if published:
            if not city.summary:
                raise HTTPException(422)
            await conn.execute(
                update(City)
                .where(City.id == city.id)
                .values(
                    status="published",
                    published_at=now,
                    last_verified_at=now,
                    updated_at=now,
                )
            )
            status, note, action = "published", "city published", "city_published"
        else:
            await conn.execute(
                update(City)
                .where(City.id == city.id)
                .values(status="review", published_at=None, updated_at=now)
            )
            status, note, action = "review", "city unpublished", "city_unpublished"
        await conn.execute(
            insert(Revision).values(
                id=uuid4(),
                subject_type="city",
                subject_id=city.id,
                status=status,
                snapshot=await _city_snapshot(conn, city.id),
                note=note,
                actor_id=actor.id,
            )
        )
        await audit(conn, action, actor_id=actor.id, subject=f"{country_slug}/{city_slug}")
    return await get_city(engine, country_slug, city_slug)


async def _city_row(
    conn: AsyncConnection, country_slug: str, city_slug: str
) -> tuple[PlaceRef, PlaceRef]:
    country = await _country_row(conn, country_slug)
    row = (
        await conn.execute(
            select(City.id, City.slug, City.name).where(
                City.country_id == country.id, City.slug == city_slug
            )
        )
    ).first()
    if row is None:
        raise HTTPException(404)
    return country, PlaceRef(row.id, row.slug, row.name)


async def list_attractions(
    engine: AsyncEngine, country_slug: str, city_slug: str
) -> AdminAttractionPage:
    async with engine.connect() as conn:
        _, city = await _city_row(conn, country_slug, city_slug)
        rows = (
            await conn.execute(
                select(
                    Attraction.slug,
                    Attraction.name,
                    Attraction.status,
                    Attraction.featured,
                    Attraction.last_verified_at,
                )
                .where(Attraction.city_id == city.id)
                .order_by(Attraction.rank, Attraction.name)
            )
        ).all()
        items = [
            AdminAttractionSummary(
                slug=row.slug,
                name=row.name,
                status=row.status,
                featured=row.featured,
                last_verified_at=row.last_verified_at,
            )
            for row in rows
        ]
        return AdminAttractionPage(items=items, total=len(items))


async def get_attraction(
    engine: AsyncEngine, country_slug: str, city_slug: str, attraction_slug: str
) -> AdminAttractionDetail:
    async with engine.connect() as conn:
        country, city = await _city_row(conn, country_slug, city_slug)
        row = (
            await conn.execute(
                select(
                    Attraction.id,
                    Attraction.slug,
                    Attraction.name,
                    Attraction.status,
                    Attraction.featured,
                    Attraction.last_verified_at,
                    Attraction.summary,
                    Attraction.description,
                    Attraction.official_url,
                    Attraction.seo_title,
                    Attraction.seo_description,
                ).where(Attraction.city_id == city.id, Attraction.slug == attraction_slug)
            )
        ).first()
        if row is None:
            raise HTTPException(404)
        return AdminAttractionDetail(
            slug=row.slug,
            name=row.name,
            status=row.status,
            featured=row.featured,
            last_verified_at=row.last_verified_at,
            country=country.slug,
            city=city.slug,
            city_name=city.name,
            summary=row.summary,
            description=row.description,
            official_url=row.official_url,
            seo_title=row.seo_title,
            seo_description=row.seo_description,
            sources=await _sources(conn, "attraction", row.id),
        )


async def _attraction_snapshot(conn: AsyncConnection, attraction_id: object) -> dict[str, object]:
    row = (
        await conn.execute(
            select(
                Attraction.slug,
                Attraction.summary,
                Attraction.description,
                Attraction.seo_title,
                Attraction.seo_description,
                Attraction.featured,
                Attraction.status,
            ).where(Attraction.id == attraction_id)
        )
    ).one()
    return {
        "slug": row.slug,
        "summary": row.summary,
        "description": row.description,
        "seo_title": row.seo_title,
        "seo_description": row.seo_description,
        "featured": row.featured,
        "status": row.status,
    }


async def patch_attraction(
    engine: AsyncEngine,
    actor: Actor,
    country_slug: str,
    city_slug: str,
    attraction_slug: str,
    change: AttractionPatch,
) -> AdminAttractionDetail:
    async with engine.begin() as conn:
        _, city = await _city_row(conn, country_slug, city_slug)
        attraction = (
            await conn.execute(
                select(Attraction.id, Attraction.status).where(
                    Attraction.city_id == city.id, Attraction.slug == attraction_slug
                )
            )
        ).first()
        if attraction is None:
            raise HTTPException(404)
        values = change.model_dump(exclude_unset=True)
        if values:
            values["updated_at"] = datetime.now(UTC)
            await conn.execute(
                update(Attraction).where(Attraction.id == attraction.id).values(**values)
            )
        await conn.execute(
            insert(Revision).values(
                id=uuid4(),
                subject_type="attraction",
                subject_id=attraction.id,
                status=attraction.status,
                snapshot=await _attraction_snapshot(conn, attraction.id),
                note="attraction updated",
                actor_id=actor.id,
            )
        )
        await audit(
            conn,
            "attraction_updated",
            actor_id=actor.id,
            subject=f"{country_slug}/{city_slug}/{attraction_slug}",
        )
    return await get_attraction(engine, country_slug, city_slug, attraction_slug)


async def set_attraction_published(
    engine: AsyncEngine,
    actor: Actor,
    country_slug: str,
    city_slug: str,
    attraction_slug: str,
    published: bool,
) -> AdminAttractionDetail:
    async with engine.begin() as conn:
        _, city = await _city_row(conn, country_slug, city_slug)
        attraction = (
            await conn.execute(
                select(Attraction.id, Attraction.summary).where(
                    Attraction.city_id == city.id, Attraction.slug == attraction_slug
                )
            )
        ).first()
        if attraction is None:
            raise HTTPException(404)
        now = datetime.now(UTC)
        if published:
            if not attraction.summary:
                raise HTTPException(422)
            await conn.execute(
                update(Attraction)
                .where(Attraction.id == attraction.id)
                .values(
                    status="published",
                    published_at=now,
                    last_verified_at=now,
                    updated_at=now,
                )
            )
            status, note, action = "published", "attraction published", "attraction_published"
        else:
            await conn.execute(
                update(Attraction)
                .where(Attraction.id == attraction.id)
                .values(status="review", published_at=None, updated_at=now)
            )
            status, note, action = "review", "attraction unpublished", "attraction_unpublished"
        await conn.execute(
            insert(Revision).values(
                id=uuid4(),
                subject_type="attraction",
                subject_id=attraction.id,
                status=status,
                snapshot=await _attraction_snapshot(conn, attraction.id),
                note=note,
                actor_id=actor.id,
            )
        )
        await audit(
            conn,
            action,
            actor_id=actor.id,
            subject=f"{country_slug}/{city_slug}/{attraction_slug}",
        )
    return await get_attraction(engine, country_slug, city_slug, attraction_slug)
