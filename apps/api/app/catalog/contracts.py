from typing import Annotated, Literal, Self

from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, model_validator

from app.db.models import SLUG

Slug = Annotated[str, Field(pattern=SLUG, max_length=64)]
Style = Literal["beach", "mountains", "culture", "city"]
PriceBasis = Literal["per_person", "per_room", "package_total"]
Source = Literal["sample", "owner", "fastmytrip"]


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
    slug: str
    name: str
    country: str


class PackageSummary(BaseModel):
    slug: str
    title: str
    destination: DestinationRef
    duration_days: int
    style: Style
    stops: list[str]
    photo: Photo | None
    price: Price | None
    source: Source


class ItineraryStop(BaseModel):
    day: int
    title: str
    description: str | None


class PackageDetail(PackageSummary):
    overview: str
    itinerary: list[ItineraryStop]
    photos: list[Photo]
    inclusions: list[str]
    exclusions: list[str]


class DestinationSummary(BaseModel):
    slug: str
    name: str
    country: str
    region: str
    summary: str
    photo: Photo | None
    package_count: int
    source: Source


class DestinationDetail(DestinationSummary):
    description: str
    packages: list[PackageSummary]


class PackagePage(BaseModel):
    items: list[PackageSummary]
    total: int
    offset: int
    limit: int


class DestinationPage(BaseModel):
    items: list[DestinationSummary]
    total: int
    offset: int
    limit: int


class PackageQuery(BaseModel):
    model_config = ConfigDict(extra="forbid")
    destination: Slug | None = None
    style: Style | None = None
    min_days: int | None = Field(default=None, ge=1, le=60)
    max_days: int | None = Field(default=None, ge=1, le=60)
    offset: int = Field(default=0, ge=0, le=1000)
    limit: int = Field(default=12, ge=1, le=24)

    @model_validator(mode="after")
    def ordered(self) -> Self:
        if self.min_days and self.max_days and self.min_days > self.max_days:
            raise ValueError("min_days exceeds max_days")
        return self


class DestinationQuery(BaseModel):
    model_config = ConfigDict(extra="forbid")
    offset: int = Field(default=0, ge=0, le=1000)
    limit: int = Field(default=24, ge=1, le=24)
