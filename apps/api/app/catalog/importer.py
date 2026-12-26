"""Validated catalogue import. Existing package copy stays insert-only.

Development seeds the labelled samples. Owner or FastMyTrip data uses the same file format once
an approved export exists and a dedicated importer role is agreed (DISC-01, MEMORY D-13).
"""

from pathlib import Path
from typing import Annotated, Literal, Self
from uuid import UUID, uuid5

from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, model_validator
from sqlalchemy import func, or_, update
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncConnection

from app.catalog.contracts import Category, PriceBasis, Slug, Source, Style
from app.db.models import (
    ItineraryDay,
    Media,
    Package,
    PackageCategory,
    PackageCategoryLink,
    PackageMedia,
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


class DayIn(Strict):
    day: int = Field(ge=1, le=60)
    title: Title
    description: Body | None = None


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
                if not package.categories or not package.source_urls:
                    raise ValueError("Research packages need categories and source URLs")
        return self


def ident(kind: str, key: str) -> UUID:
    return uuid5(NAMESPACE, f"{kind}:{key}")


def read(path: Path = SAMPLES) -> Catalog:
    return Catalog.model_validate_json(path.read_bytes())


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


async def load_packages(conn: AsyncConnection, catalog: Catalog) -> None:
    """Idempotent. Runs after the destination import because packages reference its places.

    Packages seeded before destinations existed gain their place once. Unpublished research
    drafts also regain missing source URLs when the stored list is empty or a subset of the file.

    """
    for package in catalog.packages:
        package_id = ident("package", package.slug)
        price = package.price
        await conn.execute(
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
            )
            .on_conflict_do_nothing()
        )
        await conn.execute(
            insert(ItineraryDay)
            .values(
                [
                    {
                        "id": ident("day", f"{package.slug}:{stop.day}"),
                        "package_id": package_id,
                        "day_number": stop.day,
                        "title": stop.title,
                        "description": stop.description,
                    }
                    for stop in package.itinerary
                ]
            )
            .on_conflict_do_nothing()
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
        await conn.execute(
            update(Package)
            .where(Package.slug == package.slug, Package.country_id.is_(None))
            .values(**places(package))
        )
        if catalog.source == "research" and package.source_urls:
            imported = list(package.source_urls)
            await conn.execute(
                update(Package)
                .where(
                    Package.slug == package.slug,
                    Package.source == "research",
                    Package.status == "draft",
                    or_(
                        func.cardinality(Package.source_urls) == 0,
                        Package.source_urls.contained_by(imported),
                    ),
                    Package.source_urls != imported,
                )
                .values(source_urls=imported)
            )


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
