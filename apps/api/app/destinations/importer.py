"""Validated, insert-only destination import.

Until CMS-01 exists this file is the editorial path. Imported places stay in `draft` or `review`;
only an editor can publish them after checking facts and adding official sources.
"""

from datetime import UTC, date, datetime, time
from pathlib import Path
from typing import Annotated, Any, Literal, Self

from pydantic import BaseModel, ConfigDict, Field, model_validator
from sqlalchemy import func
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncConnection

from app.catalog.importer import ident
from app.db.base import SLUG
from app.db.models import Media
from app.destinations.coverage import HOLIDAY_EXCLUSIONS
from app.destinations.models import (
    Airport,
    Attraction,
    Category,
    CategoryLink,
    City,
    Continent,
    Country,
    Office,
    PlaceMedia,
    Region,
    Revision,
    Source,
)
from app.destinations.rules import fold

CONTENT = Path(__file__).with_name("content.json")
OWNERS = ("country", "city", "attraction")

Slug = Annotated[str, Field(pattern=SLUG, max_length=64)]
Name = Annotated[str, Field(min_length=1, max_length=80)]
Title = Annotated[str, Field(min_length=1, max_length=120)]
Line = Annotated[str, Field(min_length=1, max_length=200)]
Body = Annotated[str, Field(min_length=1, max_length=4000)]
Url = Annotated[str, Field(pattern=r"^https://[^\s/?#]+(/[^\s]*)?$", max_length=500)]
Rank = Annotated[int, Field(ge=0, le=1000)]
Iata = Annotated[str, Field(pattern=r"^[A-Z]{3}$")]
Zone = Annotated[str, Field(pattern=r"^[A-Za-z_]+(/[A-Za-z_+-]+){1,2}$", max_length=40)]
Language = Annotated[str, Field(min_length=1, max_length=40)]
SourceKind = Literal[
    "official_tourism", "government", "immigration", "attraction", "open_data", "owner"
]


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)


class Reference(Strict):
    kind: SourceKind
    organization: Title
    title: Line | None = None
    url: Url


class AirportIn(Strict):
    iata: Iata
    name: Title


class AttractionIn(Strict):
    slug: Slug
    name: Title
    summary: Line
    description: Body | None = None
    official_url: Url | None = None
    aliases: list[Name] = Field(default=[], max_length=10)
    categories: list[Slug] = Field(default=[], max_length=6)


class CityIn(Strict):
    slug: Slug
    name: Name
    kind: Literal["city", "area"] = "city"
    summary: Line
    introduction: Body | None = None
    aliases: list[Name] = Field(default=[], max_length=10)
    categories: list[Slug] = Field(default=[], max_length=6)
    photo: Slug | None = None
    gallery: list[Slug] = Field(default=[], max_length=12)
    featured: bool = False
    rank: Rank = 100
    airports: list[AirportIn] = Field(default=[], max_length=6)
    attractions: list[AttractionIn] = Field(default=[], max_length=50)

    @model_validator(mode="after")
    def unique(self) -> Self:
        slugs = [item.slug for item in self.attractions]
        if len(set(slugs)) != len(slugs):
            raise ValueError("Duplicate attraction")
        return self


class CountryIn(Strict):
    iso2: str = Field(pattern=r"^[A-Z]{2}$")
    slug: Slug
    name: Name
    continent: Slug
    region: Slug | None = None
    capital: Name | None = None
    currencies: list[str] = Field(min_length=1, max_length=4)
    languages: list[Language] = Field(min_length=1, max_length=16)
    time_zones: list[Zone] = Field(min_length=1, max_length=12)
    summary: Line
    introduction: Body | None = None
    aliases: list[Name] = Field(default=[], max_length=10)
    categories: list[Slug] = Field(default=[], max_length=6)
    photo: Slug | None = None
    gallery: list[Slug] = Field(default=[], max_length=12)
    featured: bool = False
    rank: Rank = 100
    airports: list[AirportIn] = Field(default=[], max_length=6)
    cities: list[CityIn] = Field(default=[], max_length=200)

    @model_validator(mode="after")
    def consistent(self) -> Self:
        if self.slug == "region":
            raise ValueError("The region slug is reserved")
        if any(len(code) != 3 or not code.isupper() for code in self.currencies):
            raise ValueError("Currencies must be ISO 4217 codes")
        slugs = [city.slug for city in self.cities]
        if len(set(slugs)) != len(slugs):
            raise ValueError("Duplicate city")
        return self


class ContinentIn(Strict):
    slug: Slug
    name: Name
    rank: Rank = 100


class RegionIn(Strict):
    slug: Slug
    name: Name
    continent: Slug
    summary: Line | None = None
    rank: Rank = 100


class CategoryIn(Strict):
    slug: Slug
    name: Name
    summary: Line
    rank: Rank = 100


class PhotoIn(Strict):
    key: Slug
    alt: Line
    creator: Line
    licence: Line
    source: Url


class OfficeIn(Strict):
    country: str = Field(pattern=r"^[A-Z]{2}$")
    rank: Rank = 100


class Confirmation(Strict):
    organization: Title
    title: Line
    verified_on: date


class Content(Strict):
    source: Literal["editorial", "owner", "sample"]
    status: Literal["draft", "review"]
    checked_on: date
    references: list[Reference] = Field(max_length=20)
    continents: list[ContinentIn] = Field(max_length=10)
    regions: list[RegionIn] = Field(max_length=50)
    categories: list[CategoryIn] = Field(max_length=30)
    photos: list[PhotoIn] = Field(default=[], max_length=300)
    countries: list[CountryIn] = Field(max_length=250)
    offices: list[OfficeIn] = Field(default=[], max_length=50)
    office_confirmation: Confirmation | None = None

    @model_validator(mode="after")
    def references_resolve(self) -> Self:
        continents = {item.slug for item in self.continents}
        regions = {item.slug: item.continent for item in self.regions}
        categories = {item.slug for item in self.categories}
        groups = [*continents, *regions]
        if len(set(groups)) != len(groups) or len(categories) != len(self.categories):
            raise ValueError("Duplicate continent, region or category")
        if not set(regions.values()) <= continents:
            raise ValueError("Unknown continent")
        photos = [photo.key for photo in self.photos]
        if len(set(photos)) != len(photos):
            raise ValueError("Duplicate photo")
        for field in ("slug", "iso2"):
            values = [getattr(country, field) for country in self.countries]
            if len(set(values)) != len(values):
                raise ValueError(f"Duplicate country {field}")
        blocked = {country.iso2 for country in self.countries} & HOLIDAY_EXCLUSIONS
        if blocked:
            raise ValueError("Holiday-package exclusions cannot be listed")
        codes: list[str] = []
        for country in self.countries:
            if country.continent not in continents:
                raise ValueError("Unknown continent")
            if country.region and regions.get(country.region) != country.continent:
                raise ValueError("Region outside its continent")
            used = set(country.categories)
            codes += [airport.iata for airport in country.airports]
            for city in country.cities:
                used.update(city.categories)
                codes += [airport.iata for airport in city.airports]
                for attraction in city.attractions:
                    used.update(attraction.categories)
            if not used <= categories:
                raise ValueError("Unknown category")
        if len(set(codes)) != len(codes):
            raise ValueError("Duplicate airport")
        known = {country.iso2 for country in self.countries}
        if self.offices and (self.office_confirmation is None):
            raise ValueError("Offices need an owner confirmation")
        if not {office.country for office in self.offices} <= known:
            raise ValueError("Unknown office country")
        return self


def read(path: Path = CONTENT) -> Content:
    return Content.model_validate_json(path.read_bytes())


def country_key(country: CountryIn) -> str:
    return country.slug


def city_key(country: CountryIn, city: CityIn) -> str:
    return f"{country.slug}/{city.slug}"


def attraction_key(country: CountryIn, city: CityIn, attraction: AttractionIn) -> str:
    return f"{country.slug}/{city.slug}/{attraction.slug}"


def _instant(day: date) -> datetime:
    return datetime.combine(day, time(), UTC)


async def _insert(conn: AsyncConnection, table: Any, rows: list[dict[str, Any]]) -> None:
    if rows:
        await conn.execute(insert(table).values(rows).on_conflict_do_nothing())


class _Rows:
    def __init__(self) -> None:
        self.cities: list[dict[str, Any]] = []
        self.attractions: list[dict[str, Any]] = []
        self.airports: list[dict[str, Any]] = []
        self.media: list[dict[str, Any]] = []
        self.links: list[dict[str, Any]] = []
        self.sources: list[dict[str, Any]] = []
        self.revisions: list[dict[str, Any]] = []

    @staticmethod
    def owner(kind: str, key: str) -> dict[str, Any]:
        """Every row names all owner columns; multi-row inserts need the same keys in each row."""
        return {f"{item}_id": ident(kind, key) if item == kind else None for item in OWNERS}

    def photos(self, owner: str, key: str, hero: str | None, gallery: list[str]) -> None:
        items = ([("hero", hero)] if hero else []) + [("gallery", item) for item in gallery]
        for order, (role, photo) in enumerate(items):
            self.media.append(
                {
                    "id": ident("destination-media", f"{owner}:{key}:{photo}"),
                    "media_id": ident("media", photo),
                    **self.owner(owner, key),
                    "role": role,
                    "sort_order": order,
                }
            )

    def categories(self, owner: str, key: str, slugs: list[str]) -> None:
        for order, slug in enumerate(slugs):
            self.links.append(
                {
                    "id": ident("category-link", f"{owner}:{key}:{slug}"),
                    "category_id": ident("category", slug),
                    **self.owner(owner, key),
                    "rank": order * 10,
                }
            )

    def airports_for(self, country: CountryIn, city: CityIn | None, items: list[AirportIn]) -> None:
        for order, airport in enumerate(items):
            self.airports.append(
                {
                    "id": ident("airport", airport.iata),
                    "iata": airport.iata,
                    "name": airport.name,
                    "country_id": ident("country", country_key(country)),
                    "city_id": ident("city", city_key(country, city)) if city else None,
                    "rank": order * 10,
                }
            )

    def revision(self, subject: str, key: str, status: str, snapshot: dict[str, Any]) -> None:
        self.revisions.append(
            {
                "id": ident("revision", f"{subject}:{key}:import"),
                "subject_type": subject,
                "subject_id": ident(subject, key),
                "status": status,
                "snapshot": snapshot,
                "note": "Imported from the reviewed content file",
            }
        )


async def load(conn: AsyncConnection, content: Content) -> None:
    """Idempotent. Rows that already exist are left unchanged, so no UPDATE right is needed."""
    common = {"source": content.source, "status": content.status}
    rows = _Rows()
    await _insert(
        conn,
        Media,
        [
            {
                "id": ident("media", photo.key),
                "storage_key": photo.key,
                "alt_text": photo.alt,
                "creator": photo.creator,
                "licence": photo.licence,
                "source": photo.source,
            }
            for photo in content.photos
        ],
    )
    await _insert(
        conn,
        Continent,
        [
            {
                "id": ident("continent", item.slug),
                "slug": item.slug,
                "name": item.name,
                "rank": item.rank,
            }
            for item in content.continents
        ],
    )
    await _insert(
        conn,
        Region,
        [
            {
                "id": ident("region", item.slug),
                "continent_id": ident("continent", item.continent),
                "slug": item.slug,
                "name": item.name,
                "summary": item.summary,
                "rank": item.rank,
            }
            for item in content.regions
        ],
    )
    await _insert(
        conn,
        Category,
        [
            {
                "id": ident("category", item.slug),
                "slug": item.slug,
                "name": item.name,
                "summary": item.summary,
                "rank": item.rank,
            }
            for item in content.categories
        ],
    )
    countries: list[dict[str, Any]] = []
    for country in content.countries:
        key = country_key(country)
        countries.append(
            {
                **common,
                "id": ident("country", key),
                "continent_id": ident("continent", country.continent),
                "region_id": ident("region", country.region) if country.region else None,
                "iso2": country.iso2,
                "slug": country.slug,
                "name": country.name,
                "capital": country.capital,
                "currencies": country.currencies,
                "languages": country.languages,
                "time_zones": country.time_zones,
                "summary": country.summary,
                "introduction": country.introduction,
                "featured": country.featured,
                "rank": country.rank,
                "search_text": fold(country.name, *country.aliases),
            }
        )
        rows.photos("country", key, country.photo, country.gallery)
        rows.categories("country", key, country.categories)
        rows.airports_for(country, None, country.airports)
        rows.revision(
            "country",
            key,
            content.status,
            country.model_dump(mode="json", exclude={"cities"}),
        )
        for reference in content.references:
            rows.sources.append(
                {
                    "id": ident("source", f"country:{key}:{reference.url}"),
                    "subject_type": "country",
                    "subject_id": ident("country", key),
                    "kind": reference.kind,
                    "organization": reference.organization,
                    "title": reference.title,
                    "url": reference.url,
                    "checked_on": content.checked_on,
                }
            )
        for city in country.cities:
            place = city_key(country, city)
            rows.cities.append(
                {
                    **common,
                    "id": ident("city", place),
                    "country_id": ident("country", key),
                    "slug": city.slug,
                    "name": city.name,
                    "kind": city.kind,
                    "summary": city.summary,
                    "introduction": city.introduction,
                    "featured": city.featured,
                    "rank": city.rank,
                    "search_text": fold(city.name, *city.aliases),
                }
            )
            rows.photos("city", place, city.photo, city.gallery)
            rows.categories("city", place, city.categories)
            rows.airports_for(country, city, city.airports)
            rows.revision(
                "city", place, content.status, city.model_dump(mode="json", exclude={"attractions"})
            )
            for attraction in city.attractions:
                spot = attraction_key(country, city, attraction)
                rows.attractions.append(
                    {
                        **common,
                        "id": ident("attraction", spot),
                        "city_id": ident("city", place),
                        "slug": attraction.slug,
                        "name": attraction.name,
                        "summary": attraction.summary,
                        "description": attraction.description,
                        "official_url": attraction.official_url,
                        "search_text": fold(attraction.name, *attraction.aliases),
                    }
                )
                rows.categories("attraction", spot, attraction.categories)
    await _insert(conn, Country, countries)
    await _insert(conn, City, rows.cities)
    await _insert(conn, Attraction, rows.attractions)
    await _insert(conn, Airport, rows.airports)
    await _insert(conn, PlaceMedia, rows.media)
    await _insert(conn, CategoryLink, rows.links)
    await _insert(conn, Source, rows.sources)
    await _insert(conn, Revision, rows.revisions)
    await _offices(conn, content)


async def _offices(conn: AsyncConnection, content: Content) -> None:
    confirmation = content.office_confirmation
    if confirmation is None:
        return
    by_code = {country.iso2: country for country in content.countries}
    verified = _instant(confirmation.verified_on)
    offices: list[dict[str, Any]] = []
    sources: list[dict[str, Any]] = []
    for office in content.offices:
        office_id = ident("office", office.country)
        offices.append(
            {
                "id": office_id,
                "country_id": ident("country", country_key(by_code[office.country])),
                "source": "owner",
                "status": "published",
                "rank": office.rank,
                "published_at": func.now(),
                "last_verified_at": verified,
            }
        )
        sources.append(
            {
                "id": ident("source", f"office:{office.country}:owner"),
                "subject_type": "office",
                "subject_id": office_id,
                "kind": "owner",
                "organization": confirmation.organization,
                "title": confirmation.title,
                "url": None,
                "checked_on": confirmation.verified_on,
            }
        )
    await _insert(conn, Office, offices)
    await _insert(conn, Source, sources)
