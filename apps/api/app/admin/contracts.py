from datetime import datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.catalog.contracts import Category, Slug, Style
from app.catalog.importer import DayIn, Line

Title = Annotated[str, Field(min_length=1, max_length=120)]
Body = Annotated[str, Field(min_length=1, max_length=4000)]
SourceUrl = Annotated[str, Field(min_length=12, max_length=300, pattern=r"^https://")]


class Contract(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)


class AdminPackageSummary(Contract):
    slug: str
    title: str
    status: Literal["draft", "published", "archived"]
    source: str
    duration_days: int
    style: Style
    categories: list[Category]
    country: str | None
    featured: bool = False


class AdminPackagePage(Contract):
    items: list[AdminPackageSummary]
    total: int


class AdminPackageDetail(AdminPackageSummary):
    overview: str
    itinerary: list[DayIn]
    inclusions: list[str]
    exclusions: list[str]
    source_urls: list[str]
    photos: list[str]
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
    editorial_status: str = "research_draft"
    commercial_status: str = "pricing_pending"
    market_min_minor: int | None = None
    market_max_minor: int | None = None
    suggested_price_minor: int | None = None
    market_currency: str | None = None
    content_locked: bool = False
    last_verified_at: datetime | None = None
    faqs: list[dict[str, str]] = []
    market_observations: list[dict[str, object]] = []


class PackagePatch(Contract):
    title: Title | None = None
    overview: Body | None = None
    inclusions: list[Line] | None = Field(default=None, max_length=20)
    exclusions: list[Line] | None = Field(default=None, max_length=20)
    itinerary: list[DayIn] | None = Field(default=None, min_length=1, max_length=60)
    categories: list[Category] | None = Field(default=None, max_length=4)
    featured: bool | None = None
    source_urls: list[SourceUrl] | None = Field(default=None, max_length=8)
    photos: list[Slug] | None = Field(default=None, min_length=1, max_length=8)
    duration_nights: int | None = Field(default=None, ge=0, le=59)
    short_description: str | None = Field(default=None, min_length=1, max_length=280)
    start_place: str | None = Field(default=None, min_length=1, max_length=80)
    end_place: str | None = Field(default=None, min_length=1, max_length=80)
    route: str | None = Field(default=None, min_length=1, max_length=4000)
    highlights: list[Line] | None = Field(default=None, max_length=8)
    interests: list[str] | None = Field(default=None, max_length=6)
    accommodation: str | None = Field(default=None, min_length=1, max_length=4000)
    meals: str | None = Field(default=None, min_length=1, max_length=4000)
    transport: str | None = Field(default=None, min_length=1, max_length=4000)
    optional_activities: list[Line] | None = Field(default=None, max_length=8)
    seasonal: str | None = Field(default=None, min_length=1, max_length=4000)
    editorial_status: (
        Literal[
            "research_draft",
            "content_reviewed",
            "pricing_pending",
            "pricing_approved",
            "ready_for_publication",
        ]
        | None
    ) = None


class PackageQuery(Contract):
    status: Literal["draft", "published", "archived"] | None = None
    category: Category | None = None
    slug: Slug | None = None


EnquiryState = Literal["new", "contacted", "in_progress", "resolved", "closed"]


class EnquirySummary(Contract):
    id: str
    kind: str
    status: EnquiryState
    created_at: datetime
    trip: dict[str, object]
    name: str
    email: str | None
    phone: str | None
    message: str
    revealed: bool


class EnquiryPage(Contract):
    items: list[EnquirySummary]
    total: int


class EnquiryReveal(EnquirySummary):
    revealed: Literal[True] = True


class EnquiryStatus(Contract):
    status: EnquiryState


NewsletterState = Literal["active", "unsubscribed"]


class NewsletterSummary(Contract):
    id: str
    status: NewsletterState
    consent_at: datetime
    created_at: datetime
    email: str
    revealed: bool


class NewsletterPage(Contract):
    items: list[NewsletterSummary]
    total: int


class NewsletterReveal(NewsletterSummary):
    revealed: Literal[True] = True


AffiliationType = Literal[
    "accreditation",
    "membership",
    "certification",
    "partnership",
    "exhibition",
    "review_profile",
]
AffiliationEntity = Literal["americco", "fastmytrip"]
AffiliationVerify = Literal["unverified", "verified", "rejected"]
AffiliationStatus = Literal["draft", "published"]


class AdminAffiliationSummary(Contract):
    slug: str
    organization_name: str
    logo_path: str
    alt_text: str
    affiliation_type: AffiliationType
    affiliated_entity: AffiliationEntity
    verification_status: AffiliationVerify
    evidence_ref: str
    logo_usage_authorized: bool
    expires_at: datetime | None
    display_order: int
    status: AffiliationStatus
    public_url: str | None


class AdminAffiliationPage(Contract):
    items: list[AdminAffiliationSummary]
    total: int


CountryStatus = Literal["draft", "review", "published", "archived"]
Summary = Annotated[str, Field(min_length=1, max_length=200)]
SeoTitle = Annotated[str, Field(min_length=1, max_length=70)]
SeoDescription = Annotated[str, Field(min_length=1, max_length=160)]
Search = Annotated[str, Field(min_length=1, max_length=80)]


class AdminCountrySummary(Contract):
    slug: str
    name: str
    status: CountryStatus
    region: str | None
    featured: bool
    last_verified_at: datetime | None


class AdminCountryPage(Contract):
    items: list[AdminCountrySummary]
    total: int


class AdminSource(Contract):
    organization: str
    kind: str
    url: str | None
    checked_on: str


class AdminCountryDetail(AdminCountrySummary):
    iso2: str
    capital: str | None
    summary: str
    introduction: str | None
    seo_title: str | None
    seo_description: str | None
    sources: list[AdminSource]


class CountryPatch(Contract):
    summary: Summary | None = None
    introduction: Body | None = None
    seo_title: SeoTitle | None = None
    seo_description: SeoDescription | None = None
    featured: bool | None = None


class CountryQuery(Contract):
    status: CountryStatus | None = None
    q: Search | None = None
    slug: Slug | None = None

    @field_validator("status", "q", "slug", mode="before")
    @classmethod
    def empty_to_none(cls, value: object) -> object:
        return None if value == "" else value


class AdminCitySummary(Contract):
    slug: str
    name: str
    status: CountryStatus
    kind: Literal["city", "area"]
    featured: bool
    last_verified_at: datetime | None


class AdminCityPage(Contract):
    items: list[AdminCitySummary]
    total: int


class AdminCityDetail(AdminCitySummary):
    country: str
    country_name: str
    summary: str
    introduction: str | None
    seo_title: str | None
    seo_description: str | None
    sources: list[AdminSource]


class CityPatch(Contract):
    summary: Summary | None = None
    introduction: Body | None = None
    seo_title: SeoTitle | None = None
    seo_description: SeoDescription | None = None
    featured: bool | None = None


class AdminAttractionSummary(Contract):
    slug: str
    name: str
    status: CountryStatus
    featured: bool
    last_verified_at: datetime | None


class AdminAttractionPage(Contract):
    items: list[AdminAttractionSummary]
    total: int


class AdminAttractionDetail(AdminAttractionSummary):
    country: str
    city: str
    city_name: str
    summary: str
    description: str | None
    official_url: str | None
    seo_title: str | None
    seo_description: str | None
    sources: list[AdminSource]


class AttractionPatch(Contract):
    summary: Summary | None = None
    description: Body | None = None
    seo_title: SeoTitle | None = None
    seo_description: SeoDescription | None = None
    featured: bool | None = None
