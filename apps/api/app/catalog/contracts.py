from typing import Annotated, Literal, Self

from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, field_validator, model_validator

from app.db.base import SLUG

Slug = Annotated[str, Field(pattern=SLUG, max_length=64)]
Style = Literal["beach", "mountains", "culture", "city"]
PriceBasis = Literal["per_person", "per_room", "package_total"]
Source = Literal["sample", "owner", "fastmytrip", "research"]
Category = Literal["israel", "india", "international", "pilgrimage"]
Sort = Literal["rank", "title", "duration"]


class Photo(BaseModel):
    key: str
    alt: str


class Price(BaseModel):
    """Indicative starting price. Only returned while it is within its validity date."""

    amount_minor: int
    currency: str
    basis: PriceBasis
    valid_until: AwareDatetime
    verified_at: AwareDatetime


class DestinationRef(BaseModel):
    """The city or area when the package has one, otherwise the country."""

    name: str
    country: str
    path: str


class PackageSummary(BaseModel):
    slug: str
    title: str
    destination: DestinationRef
    duration_days: int
    style: Style
    stops: list[str]
    photo: Photo | None
    photos: list[Photo] = []
    inclusions: list[str] = []
    price: Price | None
    source: Source
    categories: list[Category] = []
    featured: bool = False


class ItineraryStop(BaseModel):
    day: int
    title: str
    description: str | None
    location: str | None = None
    activities: list[str] = []
    optional_activities: list[str] = []
    meals: str | None = None
    accommodation: str | None = None


class PackageFaq(BaseModel):
    question: str
    answer: str


class PackageDetail(PackageSummary):
    overview: str
    itinerary: list[ItineraryStop]
    photos: list[Photo]
    inclusions: list[str]
    exclusions: list[str]
    duration_nights: int | None = None
    short_description: str | None = None
    start_place: str | None = None
    end_place: str | None = None
    route: str | None = None
    highlights: list[str] = []
    interests: list[str] = []
    accommodation: str | None = None
    meals: str | None = None
    transport: str | None = None
    optional_activities: list[str] = []
    seasonal: str | None = None
    faqs: list[PackageFaq] = []


class PackagePage(BaseModel):
    items: list[PackageSummary]
    total: int
    offset: int
    limit: int
    priced: bool = False


class PackageQuery(BaseModel):
    model_config = ConfigDict(extra="forbid")
    country: Slug | None = None
    style: Style | None = None
    category: Category | None = None
    q: str | None = Field(default=None, min_length=1, max_length=80)
    featured: bool | None = None
    sort: Sort = "rank"
    min_days: int | None = Field(default=None, ge=1, le=60)
    max_days: int | None = Field(default=None, ge=1, le=60)
    min_price: int | None = Field(default=None, ge=1, le=10**12)
    max_price: int | None = Field(default=None, ge=1, le=10**12)
    offset: int = Field(default=0, ge=0, le=1000)
    limit: int = Field(default=12, ge=1, le=24)

    @field_validator("q")
    @classmethod
    def clean_query(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = " ".join(value.split())
        if not cleaned or any(ord(char) < 32 for char in cleaned):
            raise ValueError("Search text is invalid")
        return cleaned

    @model_validator(mode="after")
    def ordered(self) -> Self:
        if self.min_days and self.max_days and self.min_days > self.max_days:
            raise ValueError("min_days exceeds max_days")
        if self.min_price and self.max_price and self.min_price > self.max_price:
            raise ValueError("min_price exceeds max_price")
        return self
