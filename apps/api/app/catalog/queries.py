from collections.abc import Sequence
from typing import Any
from uuid import UUID

from sqlalchemy import ColumnElement, Row, and_, func, select
from sqlalchemy.ext.asyncio import AsyncConnection

from app.catalog.contracts import (
    DestinationDetail,
    DestinationPage,
    DestinationQuery,
    DestinationRef,
    DestinationSummary,
    ItineraryStop,
    PackageDetail,
    PackagePage,
    PackageQuery,
    PackageSummary,
    Photo,
    Price,
)
from app.db.models import Destination, ItineraryDay, Media, Package, PackageMedia


def visible_destination(samples: bool) -> ColumnElement[bool]:
    rules = [Destination.published_at.is_not(None), Destination.published_at <= func.now()]
    if not samples:
        rules.append(Destination.source != "sample")
    return and_(*rules)


def visible_package(samples: bool) -> ColumnElement[bool]:
    rules = [
        Package.status == "published",
        Package.published_at <= func.now(),
        visible_destination(samples),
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
    Package.starting_price_minor,
    Package.currency,
    Package.price_basis,
    Package.valid_until,
    Package.verified_at,
    (Package.valid_until > func.now()).label("price_current"),
    Destination.slug.label("destination_slug"),
    Destination.name.label("destination_name"),
    Destination.country.label("destination_country"),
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
            ItineraryStop(day=row.day_number, title=row.title, description=row.description)
        )
    return days


async def _summaries(conn: AsyncConnection, rows: Sequence[Row[Any]]) -> list[PackageSummary]:
    ids = [row.id for row in rows]
    photos = await _photos(conn, ids) if ids else {}
    days = await _days(conn, ids) if ids else {}
    return [
        PackageSummary(
            slug=row.slug,
            title=row.title,
            destination=DestinationRef(
                slug=row.destination_slug,
                name=row.destination_name,
                country=row.destination_country,
            ),
            duration_days=row.duration_days,
            style=row.style,
            stops=[stop.title for stop in days.get(row.id, [])],
            photo=next(iter(photos.get(row.id, [])), None),
            price=_price(row),
            source=row.source,
        )
        for row in rows
    ]


def _package_rules(query: PackageQuery, samples: bool) -> list[ColumnElement[bool]]:
    rules = [visible_package(samples)]
    if query.destination:
        rules.append(Destination.slug == query.destination)
    if query.style:
        rules.append(Package.style == query.style)
    if query.min_days:
        rules.append(Package.duration_days >= query.min_days)
    if query.max_days:
        rules.append(Package.duration_days <= query.max_days)
    return rules


async def packages(conn: AsyncConnection, query: PackageQuery, samples: bool) -> PackagePage:
    rules = _package_rules(query, samples)
    joined = select(*SUMMARY).join(Destination, Package.destination_id == Destination.id)
    total = await conn.scalar(select(func.count()).select_from(joined.where(*rules).subquery()))
    rows = await conn.execute(
        joined.where(*rules)
        .order_by(Package.rank, Package.title)
        .offset(query.offset)
        .limit(query.limit)
    )
    return PackagePage(
        items=await _summaries(conn, rows.all()),
        total=total or 0,
        offset=query.offset,
        limit=query.limit,
    )


async def package(conn: AsyncConnection, slug: str, samples: bool) -> PackageDetail | None:
    row = (
        await conn.execute(
            select(*SUMMARY, Package.overview, Package.inclusions, Package.exclusions)
            .join(Destination, Package.destination_id == Destination.id)
            .where(Package.slug == slug, visible_package(samples))
        )
    ).first()
    if row is None:
        return None
    (summary,) = await _summaries(conn, [row])
    photos = await _photos(conn, [row.id])
    days = await _days(conn, [row.id])
    return PackageDetail(
        **summary.model_dump(),
        overview=row.overview,
        itinerary=days.get(row.id, []),
        photos=photos.get(row.id, []),
        inclusions=row.inclusions,
        exclusions=row.exclusions,
    )


def _destination_columns(samples: bool) -> tuple[Any, ...]:
    count = (
        select(func.count(Package.id))
        .where(
            Package.destination_id == Destination.id,
            Package.status == "published",
            Package.published_at <= func.now(),
            *([] if samples else [Package.source != "sample"]),
        )
        .scalar_subquery()
    )
    return (
        Destination.slug,
        Destination.name,
        Destination.country,
        Destination.region,
        Destination.summary,
        Destination.description,
        Destination.source,
        Media.storage_key,
        Media.alt_text,
        count.label("package_count"),
    )


def _destination(row: Row[Any]) -> DestinationSummary:
    return DestinationSummary(
        slug=row.slug,
        name=row.name,
        country=row.country,
        region=row.region,
        summary=row.summary,
        photo=Photo(key=row.storage_key, alt=row.alt_text) if row.storage_key else None,
        package_count=row.package_count,
        source=row.source,
    )


def _destinations(samples: bool) -> Any:
    return select(*_destination_columns(samples)).outerjoin(
        Media, and_(Destination.cover_media_id == Media.id, Media.status == "active")
    )


async def destinations(
    conn: AsyncConnection, query: DestinationQuery, samples: bool
) -> DestinationPage:
    rule = visible_destination(samples)
    total = await conn.scalar(select(func.count(Destination.id)).where(rule))
    rows = await conn.execute(
        _destinations(samples)
        .where(rule)
        .order_by(Destination.rank, Destination.name)
        .offset(query.offset)
        .limit(query.limit)
    )
    return DestinationPage(
        items=[_destination(row) for row in rows],
        total=total or 0,
        offset=query.offset,
        limit=query.limit,
    )


async def destination(conn: AsyncConnection, slug: str, samples: bool) -> DestinationDetail | None:
    row = (
        await conn.execute(
            _destinations(samples).where(Destination.slug == slug, visible_destination(samples))
        )
    ).first()
    if row is None:
        return None
    page = await packages(conn, PackageQuery(destination=slug, limit=24), samples)
    return DestinationDetail(
        **_destination(row).model_dump(), description=row.description, packages=page.items
    )
