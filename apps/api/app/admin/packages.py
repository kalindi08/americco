"""Staff package review. Public catalogue rules stay unchanged."""

from datetime import UTC, datetime
from uuid import UUID, uuid4

from sqlalchemy import delete, insert, select, update
from sqlalchemy.ext.asyncio import AsyncConnection, AsyncEngine
from starlette.exceptions import HTTPException

from app.admin.contracts import (
    AdminPackageDetail,
    AdminPackagePage,
    AdminPackageSummary,
    PackagePatch,
    PackageQuery,
)
from app.auth.service import Actor, audit
from app.catalog.importer import ident
from app.db.models import (
    ItineraryDay,
    Media,
    Package,
    PackageCategory,
    PackageCategoryLink,
    PackageMedia,
    PackagePriceObservation,
)
from app.destinations.models import Country


async def _categories(conn: AsyncConnection, package_id: object) -> list[str]:
    rows = await conn.execute(
        select(PackageCategory.slug)
        .join(PackageCategoryLink, PackageCategory.id == PackageCategoryLink.category_id)
        .where(PackageCategoryLink.package_id == package_id)
        .order_by(PackageCategory.slug)
    )
    return [row.slug for row in rows]


async def list_packages(engine: AsyncEngine, query: PackageQuery) -> AdminPackagePage:
    async with engine.connect() as conn:
        stmt = (
            select(
                Package.id,
                Package.slug,
                Package.title,
                Package.status,
                Package.source,
                Package.duration_days,
                Package.style,
                Package.featured,
                Country.slug.label("country"),
            )
            .outerjoin(Country, Package.country_id == Country.id)
            .order_by(Package.status, Package.rank, Package.title)
        )
        if query.status:
            stmt = stmt.where(Package.status == query.status)
        if query.slug:
            stmt = stmt.where(Package.slug == query.slug)
        if query.category:
            stmt = stmt.where(
                Package.id.in_(
                    select(PackageCategoryLink.package_id)
                    .join(PackageCategory, PackageCategory.id == PackageCategoryLink.category_id)
                    .where(PackageCategory.slug == query.category)
                )
            )
        rows = (await conn.execute(stmt)).all()
        categories: dict[UUID, list[str]] = {}
        if rows:
            links = await conn.execute(
                select(PackageCategoryLink.package_id, PackageCategory.slug)
                .join(PackageCategory, PackageCategory.id == PackageCategoryLink.category_id)
                .where(PackageCategoryLink.package_id.in_([row.id for row in rows]))
                .order_by(PackageCategory.slug)
            )
            for package_id, category in links:
                categories.setdefault(package_id, []).append(category)
        items = [
            AdminPackageSummary(
                slug=row.slug,
                title=row.title,
                status=row.status,
                source=row.source,
                duration_days=row.duration_days,
                style=row.style,
                categories=categories.get(row.id, []),
                country=row.country,
                featured=row.featured,
            )
            for row in rows
        ]
        return AdminPackagePage(items=items, total=len(items))


async def get_package(engine: AsyncEngine, slug: str) -> AdminPackageDetail:
    async with engine.connect() as conn:
        row = (
            await conn.execute(
                select(
                    Package.id,
                    Package.slug,
                    Package.title,
                    Package.status,
                    Package.source,
                    Package.duration_days,
                    Package.style,
                    Package.overview,
                    Package.inclusions,
                    Package.exclusions,
                    Package.source_urls,
                    Package.featured,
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
                    Package.editorial_status,
                    Package.commercial_status,
                    Package.market_min_minor,
                    Package.market_max_minor,
                    Package.suggested_price_minor,
                    Package.market_currency,
                    Package.content_locked,
                    Package.last_verified_at,
                    Package.faqs,
                    Country.slug.label("country"),
                )
                .outerjoin(Country, Package.country_id == Country.id)
                .where(Package.slug == slug)
            )
        ).first()
        if row is None:
            raise HTTPException(404)
        days = (
            await conn.execute(
                select(
                    ItineraryDay.day_number,
                    ItineraryDay.title,
                    ItineraryDay.description,
                    ItineraryDay.location,
                    ItineraryDay.activities,
                    ItineraryDay.optional_activities,
                    ItineraryDay.meals,
                    ItineraryDay.accommodation,
                )
                .where(ItineraryDay.package_id == row.id)
                .order_by(ItineraryDay.day_number)
            )
        ).all()
        photos = (
            await conn.execute(
                select(Media.storage_key)
                .join(PackageMedia, PackageMedia.media_id == Media.id)
                .where(PackageMedia.package_id == row.id)
                .order_by(PackageMedia.sort_order)
            )
        ).scalars()
        observations = (
            await conn.execute(
                select(
                    PackagePriceObservation.source_website,
                    PackagePriceObservation.source_url,
                    PackagePriceObservation.checked_at,
                    PackagePriceObservation.currency,
                    PackagePriceObservation.displayed_price_minor,
                    PackagePriceObservation.basis,
                    PackagePriceObservation.departure,
                    PackagePriceObservation.duration_days,
                    PackagePriceObservation.travel_window,
                    PackagePriceObservation.hotel_category,
                    PackagePriceObservation.occupancy,
                    PackagePriceObservation.flights_included,
                    PackagePriceObservation.taxes_included,
                    PackagePriceObservation.conditions,
                )
                .where(PackagePriceObservation.package_id == row.id)
                .order_by(PackagePriceObservation.checked_at)
            )
        ).all()
        return AdminPackageDetail(
            slug=row.slug,
            title=row.title,
            status=row.status,
            source=row.source,
            duration_days=row.duration_days,
            style=row.style,
            categories=await _categories(conn, row.id),
            country=row.country,
            featured=row.featured,
            overview=row.overview,
            itinerary=[
                {
                    "day": day.day_number,
                    "title": day.title,
                    "description": day.description,
                    "location": day.location,
                    "activities": list(day.activities or []),
                    "optional_activities": list(day.optional_activities or []),
                    "meals": day.meals,
                    "accommodation": day.accommodation,
                }
                for day in days
            ],
            inclusions=row.inclusions,
            exclusions=row.exclusions,
            source_urls=row.source_urls,
            photos=list(photos),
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
            editorial_status=row.editorial_status,
            commercial_status=row.commercial_status,
            market_min_minor=row.market_min_minor,
            market_max_minor=row.market_max_minor,
            suggested_price_minor=row.suggested_price_minor,
            market_currency=row.market_currency,
            content_locked=bool(row.content_locked),
            last_verified_at=row.last_verified_at,
            faqs=list(row.faqs or []),
            market_observations=[
                {
                    "source_website": item.source_website,
                    "source_url": item.source_url,
                    "checked_at": item.checked_at.isoformat(),
                    "currency": item.currency,
                    "displayed_price_minor": item.displayed_price_minor,
                    "basis": item.basis,
                    "departure": item.departure,
                    "duration_days": item.duration_days,
                    "travel_window": item.travel_window,
                    "hotel_category": item.hotel_category,
                    "occupancy": item.occupancy,
                    "flights_included": item.flights_included,
                    "taxes_included": item.taxes_included,
                    "conditions": item.conditions,
                }
                for item in observations
            ],
        )


async def patch_package(
    engine: AsyncEngine, actor: Actor, slug: str, change: PackagePatch
) -> AdminPackageDetail:
    async with engine.begin() as conn:
        package = (
            await conn.execute(
                select(Package.id, Package.duration_days).where(Package.slug == slug)
            )
        ).first()
        if package is None:
            raise HTTPException(404)
        values = change.model_dump(exclude_none=True, exclude={"itinerary", "categories", "photos"})
        values["content_locked"] = True
        if values:
            await conn.execute(update(Package).where(Package.id == package.id).values(**values))
        if change.itinerary is not None:
            days = [stop.day for stop in change.itinerary]
            if days != list(range(1, package.duration_days + 1)):
                raise HTTPException(422)
            await conn.execute(delete(ItineraryDay).where(ItineraryDay.package_id == package.id))
            for stop in change.itinerary:
                await conn.execute(
                    insert(ItineraryDay).values(
                        id=uuid4(),
                        package_id=package.id,
                        day_number=stop.day,
                        title=stop.title,
                        description=stop.description,
                        location=stop.location,
                        activities=list(stop.activities),
                        optional_activities=list(stop.optional_activities),
                        meals=stop.meals,
                        accommodation=stop.accommodation,
                    )
                )
        if change.categories is not None:
            await conn.execute(
                delete(PackageCategoryLink).where(PackageCategoryLink.package_id == package.id)
            )
            for category in change.categories:
                await conn.execute(
                    insert(PackageCategoryLink).values(
                        package_id=package.id,
                        category_id=ident("package-category", category),
                    )
                )
        if change.photos is not None:
            if len(set(change.photos)) != len(change.photos):
                raise HTTPException(422)
            media_ids: list[UUID] = []
            for key in change.photos:
                media_id = await conn.scalar(select(Media.id).where(Media.storage_key == key))
                if media_id is None:
                    raise HTTPException(422)
                media_ids.append(media_id)
            await conn.execute(delete(PackageMedia).where(PackageMedia.package_id == package.id))
            for order, media_id in enumerate(media_ids):
                await conn.execute(
                    insert(PackageMedia).values(
                        package_id=package.id,
                        media_id=media_id,
                        sort_order=order,
                    )
                )
        await audit(conn, "package_updated", actor_id=actor.id, subject=slug)
    return await get_package(engine, slug)


async def set_published(
    engine: AsyncEngine, actor: Actor, slug: str, published: bool
) -> AdminPackageDetail:
    async with engine.begin() as conn:
        package = (
            await conn.execute(
                select(
                    Package.id,
                    Package.duration_days,
                    Package.country_id,
                    Package.source,
                    Package.source_urls,
                ).where(Package.slug == slug)
            )
        ).first()
        if package is None:
            raise HTTPException(404)
        if published:
            days = [
                row.day_number
                for row in (
                    await conn.execute(
                        select(ItineraryDay.day_number)
                        .where(ItineraryDay.package_id == package.id)
                        .order_by(ItineraryDay.day_number)
                    )
                ).all()
            ]
            if days != list(range(1, package.duration_days + 1)) or package.country_id is None:
                raise HTTPException(422)
            if package.source == "research" and not package.source_urls:
                raise HTTPException(422)
            await conn.execute(
                update(Package)
                .where(Package.id == package.id)
                .values(status="published", published_at=datetime.now(UTC))
            )
            await audit(conn, "package_published", actor_id=actor.id, subject=slug)
        else:
            await conn.execute(
                update(Package)
                .where(Package.id == package.id)
                .values(status="draft", published_at=None)
            )
            await audit(conn, "package_unpublished", actor_id=actor.id, subject=slug)
    return await get_package(engine, slug)
