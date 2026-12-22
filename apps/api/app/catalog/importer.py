"""Validated, insert-only catalogue import.

Development seeds the labelled samples. Owner or FastMyTrip data uses the same file format once
an approved export exists and a dedicated importer role is agreed (DISC-01, MEMORY D-13).
"""

from pathlib import Path
from typing import Annotated, Literal, Self
from uuid import UUID, uuid5

from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, model_validator
from sqlalchemy import func
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncConnection

from app.catalog.contracts import PriceBasis, Slug, Source, Style
from app.db.models import Destination, ItineraryDay, Media, Package, PackageMedia

SAMPLES = Path(__file__).with_name("samples.json")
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


class DestinationIn(Strict):
    slug: Slug
    name: Name
    country: Name
    region: Name
    summary: Line
    description: Body
    photo: Slug | None = None
    rank: Rank = 100
    published: bool = True


class PackageIn(Strict):
    slug: Slug
    destination: Slug
    title: Title
    duration_days: int = Field(ge=1, le=60)
    style: Style
    overview: Body
    itinerary: list[DayIn] = Field(min_length=1, max_length=60)
    photos: list[Slug] = Field(min_length=1, max_length=8)
    inclusions: list[Line] = Field(default=[], max_length=20)
    exclusions: list[Line] = Field(default=[], max_length=20)
    price: PriceIn | None = None
    status: Literal["draft", "published"] = "published"
    rank: Rank = 100

    @model_validator(mode="after")
    def consistent(self) -> Self:
        days = [stop.day for stop in self.itinerary]
        if days != sorted(set(days)) or days[-1] > self.duration_days:
            raise ValueError("Itinerary days must be unique, ordered and within the duration")
        if len(set(self.photos)) != len(self.photos):
            raise ValueError("Duplicate photo")
        return self


class Catalog(Strict):
    source: Source
    photos: list[PhotoIn] = Field(max_length=500)
    destinations: list[DestinationIn] = Field(max_length=200)
    packages: list[PackageIn] = Field(max_length=1000)

    @model_validator(mode="after")
    def references(self) -> Self:
        photos = {photo.key for photo in self.photos}
        places = {place.slug for place in self.destinations}
        slugs = [package.slug for package in self.packages]
        if len(photos) != len(self.photos) or len(places) != len(self.destinations):
            raise ValueError("Duplicate photo or destination")
        if len(set(slugs)) != len(slugs):
            raise ValueError("Duplicate package")
        used = {place.photo for place in self.destinations if place.photo}
        used.update(key for package in self.packages for key in package.photos)
        if not used <= photos or not {p.destination for p in self.packages} <= places:
            raise ValueError("Unknown photo or destination")
        return self


def ident(kind: str, key: str) -> UUID:
    return uuid5(NAMESPACE, f"{kind}:{key}")


def read(path: Path = SAMPLES) -> Catalog:
    return Catalog.model_validate_json(path.read_bytes())


async def load(conn: AsyncConnection, catalog: Catalog) -> None:
    """Idempotent. Rows that already exist are left unchanged, so no UPDATE right is needed."""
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
                    }
                    for photo in catalog.photos
                ]
            )
            .on_conflict_do_nothing()
        )
    if catalog.destinations:
        await conn.execute(
            insert(Destination)
            .values(
                [
                    {
                        "id": ident("destination", place.slug),
                        "slug": place.slug,
                        "name": place.name,
                        "country": place.country,
                        "region": place.region,
                        "summary": place.summary,
                        "description": place.description,
                        "cover_media_id": ident("media", place.photo) if place.photo else None,
                        "source": catalog.source,
                        "rank": place.rank,
                        "published_at": func.now() if place.published else None,
                    }
                    for place in catalog.destinations
                ]
            )
            .on_conflict_do_nothing()
        )
    for package in catalog.packages:
        package_id = ident("package", package.slug)
        price = package.price
        await conn.execute(
            insert(Package)
            .values(
                id=package_id,
                destination_id=ident("destination", package.destination),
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
                published_at=func.now() if package.status == "published" else None,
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
