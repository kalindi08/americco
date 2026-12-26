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
        items = [
            AdminPackageSummary(
                slug=row.slug,
                title=row.title,
                status=row.status,
                source=row.source,
                duration_days=row.duration_days,
                style=row.style,
                categories=await _categories(conn, row.id),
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
                select(ItineraryDay.day_number, ItineraryDay.title, ItineraryDay.description)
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
                {"day": day.day_number, "title": day.title, "description": day.description}
                for day in days
            ],
            inclusions=row.inclusions,
            exclusions=row.exclusions,
            source_urls=row.source_urls,
            photos=list(photos),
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
