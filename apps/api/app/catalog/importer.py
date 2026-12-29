"""Validated catalogue import. Existing package copy stays insert-only.

Development seeds the labelled samples. Owner or FastMyTrip data uses the same file format once
an approved export exists and a dedicated importer role is agreed (DISC-01, MEMORY D-13).
"""

from pathlib import Path
from typing import Annotated, Literal, Self
from uuid import UUID, uuid5

from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, model_validator
from sqlalchemy import delete, func, or_, select, update
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncConnection, create_async_engine

from app.catalog.contracts import Category, PriceBasis, Slug, Source, Style
from app.db.models import (
    ItineraryDay,
    Media,
    Package,
    PackageCategory,
    PackageCategoryLink,
    PackageMedia,
    PackagePriceObservation,
)

SAMPLES = Path(__file__).with_name("samples.json")
RESEARCH = Path(__file__).with_name("research.json")
NAMESPACE = UUID("6f1f6d1e-6a3c-4f0e-9a51-1d0f2b7c9e40")

Line = Annotated[str, Field(min_length=1, max_length=200)]
Name = Annotated[str, Field(min_length=1, max_length=80)]
Title = Annotated[str, Field(min_length=1, max_length=120)]
Body = Annotated[str, Field(min_length=1, max_length=4000)]
Rank = Annotated[int, Field(ge=0, le=1000)]


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)


class PhotoIn(Strict):
    key: Slug
    alt: Line
    source: Line
    licence: Line | None = None
    creator: Line | None = None


class PriceIn(Strict):
    amount_minor: int = Field(gt=0, le=10**12)
    currency: str = Field(pattern=r"^[A-Z]{3}$")
    basis: PriceBasis
    valid_until: AwareDatetime
    verified_at: AwareDatetime


class FaqIn(Strict):
    question: Line
    answer: Body


class ObservationIn(Strict):
    source_website: Name
    source_url: Annotated[str, Field(min_length=12, max_length=300, pattern=r"^https://")]
    checked_at: AwareDatetime
    currency: str = Field(pattern=r"^[A-Z]{3}$")
    displayed_price_minor: int = Field(gt=0, le=10**12)
    basis: Literal["per_person", "per_room", "package_total", "unknown"] = "unknown"
    departure: Name | None = None
    duration_days: int | None = Field(default=None, ge=1, le=60)
    travel_window: Line | None = None
    hotel_category: Name | None = None
    occupancy: Name | None = None
    flights_included: bool | None = None
    taxes_included: bool | None = None
    conditions: Body | None = None


class DayIn(Strict):
    day: int = Field(ge=1, le=60)
    title: Title
    description: Body | None = None
    location: Name | None = None
    activities: list[Line] = Field(default=[], max_length=8)
    optional_activities: list[Line] = Field(default=[], max_length=6)
    meals: Line | None = None
    accommodation: Line | None = None


class PackageIn(Strict):
    slug: Slug
    country: Slug
    city: Slug | None = None
    title: Title
    duration_days: int = Field(ge=1, le=60)
    style: Style
    overview: Body
    itinerary: list[DayIn] = Field(min_length=1, max_length=60)
    photos: list[Slug] = Field(min_length=1, max_length=8)
    inclusions: list[Line] = Field(default=[], max_length=20)
    exclusions: list[Line] = Field(default=[], max_length=20)
    price: PriceIn | None = None
    status: Literal["draft", "published"] = "draft"
    rank: Rank = 100
    featured: bool = False
    categories: list[Category] = Field(default=[], max_length=4)
    source_urls: list[Annotated[str, Field(min_length=12, max_length=300)]] = Field(
        default=[], max_length=8
    )
    duration_nights: int | None = Field(default=None, ge=0, le=59)
    short_description: Annotated[str, Field(min_length=1, max_length=280)] | None = None
    start_place: Name | None = None
    end_place: Name | None = None
    route: Body | None = None
    highlights: list[Line] = Field(default=[], max_length=8)
    interests: list[
        Literal["honeymoon", "luxury", "wildlife", "adventure", "family", "wellness", "heritage"]
    ] = Field(default=[], max_length=6)
    accommodation: Body | None = None
    meals: Body | None = None
    transport: Body | None = None
    optional_activities: list[Line] = Field(default=[], max_length=8)
    seasonal: Body | None = None
    faqs: list[FaqIn] = Field(default=[], max_length=8)
    editorial_status: Literal[
        "research_draft",
        "content_reviewed",
        "pricing_pending",
        "pricing_approved",
        "ready_for_publication",
    ] = "research_draft"
    commercial_status: Literal["pricing_pending", "pricing_approved"] = "pricing_pending"
    last_verified_at: AwareDatetime | None = None
    market_min_minor: int | None = Field(default=None, gt=0, le=10**12)
    market_max_minor: int | None = Field(default=None, gt=0, le=10**12)
    suggested_price_minor: int | None = Field(default=None, gt=0, le=10**12)
    market_currency: str | None = Field(default=None, pattern=r"^[A-Z]{3}$")
    market_observations: list[ObservationIn] = Field(default=[], max_length=8)

    @model_validator(mode="after")
    def consistent(self) -> Self:
        days = [stop.day for stop in self.itinerary]
        if days != sorted(set(days)) or days[-1] > self.duration_days:
            raise ValueError("Itinerary days must be unique, ordered and within the duration")
        if len(set(self.photos)) != len(self.photos):
            raise ValueError("Duplicate photo")
        if len(set(self.categories)) != len(self.categories):
            raise ValueError("Duplicate category")
        return self


class Catalog(Strict):
    source: Source
    photos: list[PhotoIn] = Field(max_length=500)
    packages: list[PackageIn] = Field(max_length=1000)

    @model_validator(mode="after")
    def references(self) -> Self:
        photos = {photo.key for photo in self.photos}
        slugs = [package.slug for package in self.packages]
        if len(photos) != len(self.photos):
            raise ValueError("Duplicate photo")
        if len(set(slugs)) != len(slugs):
            raise ValueError("Duplicate package")
        if not {key for package in self.packages for key in package.photos} <= photos:
            raise ValueError("Unknown photo")
        for package in self.packages:
            days = [stop.day for stop in package.itinerary]
            if days != list(range(1, package.duration_days + 1)):
                raise ValueError("Imported itineraries must cover every day")
        if self.source == "research":
            for photo in self.photos:
                if not photo.licence or not photo.creator:
                    raise ValueError("Research photos need a licence and creator")
            for package in self.packages:
                if package.status != "draft" or package.price is not None:
                    raise ValueError("Research packages stay unpriced drafts")
                if package.commercial_status != "pricing_pending":
                    raise ValueError("Research packages cannot carry an approved selling price")
                if not package.categories or not package.source_urls:
                    raise ValueError("Research packages need categories and source URLs")
                if package.duration_nights is None:
                    raise ValueError("Research packages need a night count")
                if not package.short_description or not package.route:
                    raise ValueError("Research packages need a short description and route")
        return self


def ident(kind: str, key: str) -> UUID:
    return uuid5(NAMESPACE, f"{kind}:{key}")


def read(path: Path = SAMPLES) -> Catalog:
    return Catalog.model_validate_json(path.read_bytes())


def research_fields(package: PackageIn) -> dict[str, object]:
    return {
        "duration_nights": package.duration_nights,
        "short_description": package.short_description,
        "start_place": package.start_place,
        "end_place": package.end_place,
        "route": package.route,
        "highlights": list(package.highlights),
        "interests": list(package.interests),
        "accommodation": package.accommodation,
        "meals": package.meals,
        "transport": package.transport,
        "optional_activities": list(package.optional_activities),
        "seasonal": package.seasonal,
        "faqs": [item.model_dump() for item in package.faqs],
        "editorial_status": package.editorial_status,
        "commercial_status": package.commercial_status,
        "last_verified_at": package.last_verified_at,
        "market_min_minor": package.market_min_minor,
        "market_max_minor": package.market_max_minor,
        "suggested_price_minor": package.suggested_price_minor,
        "market_currency": package.market_currency,
    }


def day_values(package: PackageIn, stop: DayIn) -> dict[str, object]:
    return {
        "id": ident("day", f"{package.slug}:{stop.day}"),
        "package_id": ident("package", package.slug),
        "day_number": stop.day,
        "title": stop.title,
        "description": stop.description,
        "location": stop.location,
        "activities": list(stop.activities),
        "optional_activities": list(stop.optional_activities),
        "meals": stop.meals,
        "accommodation": stop.accommodation,
    }


def places(package: PackageIn) -> dict[str, UUID | None]:
    """Same identifiers as the destination importer, so packages can point at imported places."""
    city = ident("city", f"{package.country}/{package.city}") if package.city else None
    return {"country_id": ident("country", package.country), "city_id": city}


async def load_photos(conn: AsyncConnection, catalog: Catalog) -> None:
    """Idempotent. Existing rows keep their values; empty licence or creator fields are filled."""
    if catalog.photos:
        await conn.execute(
            insert(Media)
            .values(
                [
                    {
                        "id": ident("media", photo.key),
                        "storage_key": photo.key,
                        "alt_text": photo.alt,
                        "source": photo.source,
                        "licence": photo.licence,
                        "creator": photo.creator,
                    }
                    for photo in catalog.photos
                ]
            )
            .on_conflict_do_nothing()
        )
        for photo in catalog.photos:
            if photo.licence:
                await conn.execute(
                    update(Media)
                    .where(
                        Media.storage_key == photo.key,
                        or_(Media.licence.is_(None), Media.licence == ""),
                    )
                    .values(licence=photo.licence)
                )
            if photo.creator:
                await conn.execute(
                    update(Media)
                    .where(
                        Media.storage_key == photo.key,
                        or_(Media.creator.is_(None), Media.creator == ""),
                    )
                    .values(creator=photo.creator)
                )


async def load_packages(
    conn: AsyncConnection, catalog: Catalog, *, insert_only: bool = False
) -> int:
    """Refresh only editable research drafts. Return the number of new packages."""
    added = 0
    for package in catalog.packages:
        package_id = ident("package", package.slug)
        price = package.price
        inserted = await conn.scalar(
            insert(Package)
            .values(
                id=package_id,
                **places(package),
                slug=package.slug,
                title=package.title,
                duration_days=package.duration_days,
                style=package.style,
                overview=package.overview,
                inclusions=list(package.inclusions),
                exclusions=list(package.exclusions),
                starting_price_minor=price.amount_minor if price else None,
                currency=price.currency if price else None,
                price_basis=price.basis if price else None,
                valid_until=price.valid_until if price else None,
                verified_at=price.verified_at if price else None,
                source=catalog.source,
                status=package.status,
                rank=package.rank,
                featured=package.featured,
                published_at=func.now() if package.status == "published" else None,
                researched_at=func.now() if catalog.source == "research" else None,
                source_urls=list(package.source_urls),
                **research_fields(package),
            )
            .on_conflict_do_nothing()
            .returning(Package.id)
        )
        if inserted is not None:
            added += 1
        elif insert_only:
            continue
        elif catalog.source == "research":
            # Guard the parent and every child relation with the same atomic write.
            refreshed = await conn.scalar(
                update(Package)
                .where(
                    Package.id == package_id,
                    Package.slug == package.slug,
                    Package.source == "research",
                    Package.status == "draft",
                    Package.content_locked.is_(False),
                    Package.editorial_status == "research_draft",
                    Package.commercial_status == "pricing_pending",
                    Package.starting_price_minor.is_(None),
                    Package.suggested_price_minor.is_(None),
                )
                .values(
                    title=package.title,
                    duration_days=package.duration_days,
                    style=package.style,
                    overview=package.overview,
                    inclusions=list(package.inclusions),
                    exclusions=list(package.exclusions),
                    rank=package.rank,
                    source_urls=list(package.source_urls),
                    **places(package),
                    **research_fields(package),
                )
                .returning(Package.id)
            )
            if refreshed is None:
                continue
            for relation in (
                ItineraryDay,
                PackageMedia,
                PackageCategoryLink,
                PackagePriceObservation,
            ):
                await conn.execute(delete(relation).where(relation.package_id == package_id))
        else:
            # Backfill places on labelled samples seeded before destination support.
            await conn.execute(
                update(Package)
                .where(Package.id == package_id, Package.country_id.is_(None))
                .values(**places(package))
            )
        await conn.execute(
            insert(ItineraryDay)
            .values([day_values(package, stop) for stop in package.itinerary])
            .on_conflict_do_nothing()
        )
        if catalog.source == "research" and package.market_observations:
            await conn.execute(
                insert(PackagePriceObservation).values(
                    [
                        {
                            "id": ident(
                                "observation",
                                f"{package.slug}:{item.source_url}:{item.checked_at.isoformat()}",
                            ),
                            "package_id": package_id,
                            **item.model_dump(),
                        }
                        for item in package.market_observations
                    ]
                )
            )
        await conn.execute(
            insert(PackageMedia)
            .values(
                [
                    {"package_id": package_id, "sort_order": order, "media_id": ident("media", key)}
                    for order, key in enumerate(package.photos)
                ]
            )
            .on_conflict_do_nothing()
        )
        if package.categories:
            await conn.execute(
                insert(PackageCategoryLink)
                .values(
                    [
                        {
                            "package_id": package_id,
                            "category_id": ident("package-category", category),
                        }
                        for category in package.categories
                    ]
                )
                .on_conflict_do_nothing()
            )
    return added


async def add_missing(catalog: Catalog) -> int:
    """Development only. Never run the general seed or refresh existing packages here."""
    from app.core.config import DatabaseSettings

    settings = DatabaseSettings(_secrets_dir="/run/secrets")
    if settings.app_env != "development" or settings.db_user != "americco_seed":
        raise RuntimeError("Only the development seed role may add drafts")
    if catalog.source != "research":
        raise ValueError("Only research drafts may be added")
    engine = create_async_engine(settings.url, hide_parameters=True, connect_args={"timeout": 5})
    try:
        async with engine.begin() as conn:
            existing = set((await conn.scalars(select(Package.slug))).all())
            missing = [row for row in catalog.packages if row.slug not in existing]
            if not missing:
                return 0
            used = {key for row in missing for key in row.photos}
            stored = set((await conn.scalars(select(Media.storage_key))).all())
            photos = [row for row in catalog.photos if row.key in used - stored]
            batch = catalog.model_copy(update={"packages": missing, "photos": photos})
            await load_photos(conn, batch)
            return await load_packages(conn, batch, insert_only=True)
    finally:
        await engine.dispose()


async def load_categories(conn: AsyncConnection) -> None:
    """Idempotent seed of the four commercial collections."""
    await conn.execute(
        insert(PackageCategory)
        .values(
            [
                {
                    "id": ident("package-category", slug),
                    "slug": slug,
                    "name": name,
                }
                for slug, name in (
                    ("israel", "Israel Packages"),
                    ("india", "India Tour Packages"),
                    ("international", "International Packages"),
                    ("pilgrimage", "Pilgrimage Packages"),
                )
            ]
        )
        .on_conflict_do_nothing()
    )


def report(path: Path = RESEARCH) -> dict[str, object]:
    catalog = read(path)
    categories: dict[str, int] = {}
    for package in catalog.packages:
        for category in package.categories:
            categories[category] = categories.get(category, 0) + 1
    return {
        "source": catalog.source,
        "packages": len(catalog.packages),
        "photos": len(catalog.photos),
        "categories": categories,
        "complete_itineraries": sum(
            [day.day for day in package.itinerary] == list(range(1, package.duration_days + 1))
            for package in catalog.packages
        ),
        "priced_selling": sum(package.price is not None for package in catalog.packages),
        "market_observations": sum(
            len(package.market_observations) for package in catalog.packages
        ),
        "slugs": [package.slug for package in catalog.packages],
    }


def main() -> None:
    import argparse
    import json

    parser = argparse.ArgumentParser(description="Validate a catalogue import file")
    parser.add_argument("--file", type=Path, default=RESEARCH)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--dry-run", action="store_true")
    mode.add_argument(
        "--add-missing", action="store_true", help="Insert new development drafts only"
    )
    args = parser.parse_args()
    if args.dry_run:
        print(json.dumps(report(args.file), indent=2))
    else:
        import asyncio

        print(json.dumps({"inserted": asyncio.run(add_missing(read(args.file)))}))


if __name__ == "__main__":
    main()
