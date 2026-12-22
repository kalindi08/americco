from datetime import date, datetime
from typing import Literal

from pydantic import AwareDatetime, BaseModel, ConfigDict, Field

from app.catalog.contracts import PackageSummary, Photo, Slug

Kind = Literal["country", "city", "attraction"]
Section = Literal[
    "overview",
    "best_time",
    "climate",
    "culture",
    "cuisine",
    "getting_around",
    "connectivity",
    "visa",
    "tips",
    "things_to_do",
    "food_and_drink",
    "where_to_stay",
]
SourceKind = Literal[
    "official_tourism", "government", "immigration", "attraction", "open_data", "owner"
]


class Link(BaseModel):
    slug: str
    name: str
    path: str


class Card(BaseModel):
    """A country, city or attraction in lists, search results and related places."""

    kind: Kind
    slug: str
    name: str
    path: str
    context: str
    summary: str
    photo: Photo | None
    categories: list[str]
    review: bool = Field(description="Not yet published. Only returned in local development.")


class CardPage(BaseModel):
    items: list[Card]
    total: int
    offset: int
    limit: int


class Category(BaseModel):
    slug: str
    name: str
    summary: str


class CategoryCount(Category):
    count: int


class RegionCount(BaseModel):
    slug: str
    name: str
    summary: str | None
    path: str
    count: int


class ContinentGroup(BaseModel):
    slug: str
    name: str
    path: str
    count: int
    regions: list[RegionCount]


class RegionDetail(BaseModel):
    kind: Literal["continent", "region"]
    slug: str
    name: str
    summary: str | None
    continent: Link | None
    countries: list[Card]


class GalleryPhoto(Photo):
    role: Literal["hero", "gallery"]
    caption: str | None
    creator: str | None
    licence: str | None
    source: str
    focal_x: int
    focal_y: int


class Guide(BaseModel):
    section: Section
    heading: str | None
    body: str
    audience: str | None
    last_verified_at: AwareDatetime | None


class Faq(BaseModel):
    question: str
    answer: str


class ItineraryDay(BaseModel):
    day: int
    title: str
    description: str | None


class Itinerary(BaseModel):
    slug: str
    title: str
    summary: str
    duration_days: int
    days: list[ItineraryDay]


class ArrivalAirport(BaseModel):
    iata: str
    name: str
    city: str | None
    flights: bool = Field(description="The flight search knows this airport, so it can pre-fill")


class Reference(BaseModel):
    kind: SourceKind
    organization: str
    title: str | None
    url: str | None
    checked_on: date


class Office(BaseModel):
    """A FastMyTrip branch record. Contact details appear only once verified."""

    operator: Literal["FastMyTrip"]
    country: str
    iso2: str
    path: str | None
    city: str | None
    name: str | None
    address: str | None
    phone: str | None
    email: str | None
    hours: str | None
    languages: list[str]
    contact_verified_at: AwareDatetime | None
    last_verified_at: AwareDatetime | None


class Facts(BaseModel):
    capital: str | None
    currencies: list[str]
    languages: list[str]
    time_zones: list[str]


class PlaceDetail(BaseModel):
    slug: str
    name: str
    path: str
    summary: str
    introduction: str | None
    review: bool
    photo: Photo | None
    gallery: list[GalleryPhoto]
    categories: list[Category]
    guides: list[Guide]
    faqs: list[Faq]
    sources: list[Reference]
    seo_title: str | None
    seo_description: str | None
    published_at: datetime | None
    last_verified_at: datetime | None
    updated_at: datetime


class CountryDetail(PlaceDetail):
    iso2: str
    continent: Link
    region: Link | None
    facts: Facts
    airports: list[ArrivalAirport]
    cities: list[Card]
    attractions: list[Card]
    itineraries: list[Itinerary]
    related: list[Card]
    offices: list[Office]
    packages: list[PackageSummary]


class CityDetail(PlaceDetail):
    kind: Literal["city", "area"]
    country: Link
    airports: list[ArrivalAirport]
    attractions: list[Card]
    itineraries: list[Itinerary]
    related: list[Card]
    packages: list[PackageSummary]


class Visitor(BaseModel):
    opening_hours: str | None
    entry_fees: str | None
    verified_at: AwareDatetime


class AttractionDetail(PlaceDetail):
    country: Link
    city: Link
    official_url: str | None
    visitor: Visitor | None
    nearby: list[Card]


class CountryQuery(BaseModel):
    model_config = ConfigDict(extra="forbid")
    q: str = Field(default="", max_length=64, pattern=r"^[\p{L}\p{M} .'-]*$")
    continent: Slug | None = None
    region: Slug | None = None
    category: Slug | None = None
    featured: bool = False
    holidays: bool = False
    offset: int = Field(default=0, ge=0, le=1000)
    limit: int = Field(default=24, ge=1, le=24)


class PageQuery(BaseModel):
    model_config = ConfigDict(extra="forbid")
    offset: int = Field(default=0, ge=0, le=1000)
    limit: int = Field(default=24, ge=1, le=48)


class SearchQuery(BaseModel):
    model_config = ConfigDict(extra="forbid")
    q: str = Field(min_length=2, max_length=64, pattern=r"^[\p{L}\p{M} .'-]*$")
    offset: int = Field(default=0, ge=0, le=100)
    limit: int = Field(default=10, ge=1, le=20)


class FeaturedQuery(BaseModel):
    model_config = ConfigDict(extra="forbid")
    category: Slug | None = None
    limit: int = Field(default=12, ge=1, le=12)
