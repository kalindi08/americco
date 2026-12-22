"""Destination catalogue: places, editorial content, airports, offices and sources (GEO-01)."""

from datetime import date, datetime
from decimal import Decimal
from uuid import UUID

from sqlalchemy import (
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Numeric,
    SmallInteger,
    String,
    Text,
    UniqueConstraint,
    false,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import ARRAY, JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import SLUG, Base

STATUSES = ("draft", "review", "published", "archived")
SOURCES = ("sample", "editorial", "owner")
SECTIONS = (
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
)
SUBJECTS = ("country", "city", "attraction", "guide", "faq", "itinerary", "airport", "office")
SOURCE_KINDS = (
    "official_tourism",
    "government",
    "immigration",
    "attraction",
    "open_data",
    "owner",
)
LOCALE = "^[a-z]{2}(-[A-Z]{2})?$"


def one_of(values: tuple[str, ...]) -> str:
    return "(" + ", ".join(f"'{value}'" for value in values) + ")"


def reviewed(prefix: str) -> tuple[CheckConstraint, ...]:
    return (
        CheckConstraint(f"status IN {one_of(STATUSES)}", name=f"{prefix}_status"),
        CheckConstraint(f"source IN {one_of(SOURCES)}", name=f"{prefix}_source"),
        CheckConstraint(
            "status <> 'published' OR (published_at IS NOT NULL AND last_verified_at IS NOT NULL)",
            name=f"{prefix}_published",
        ),
    )


def owned(prefix: str, *columns: str) -> CheckConstraint:
    return CheckConstraint(f"num_nonnulls({', '.join(columns)}) = 1", name=f"{prefix}_owner")


def slugged(prefix: str) -> CheckConstraint:
    return CheckConstraint(f"slug ~ '{SLUG}'", name=f"{prefix}_slug")


def place(table: str) -> Mapped[UUID | None]:
    return mapped_column(ForeignKey(f"{table}.id", ondelete="CASCADE"), index=True)


class Reviewed:
    """Editorial lifecycle shared by every public content row."""

    status: Mapped[str] = mapped_column(String(16), server_default="draft")
    source: Mapped[str] = mapped_column(String(16))
    rank: Mapped[int] = mapped_column(SmallInteger, server_default=text("100"))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    last_verified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class Place(Reviewed):
    featured: Mapped[bool] = mapped_column(server_default=false())
    seo_title: Mapped[str | None] = mapped_column(String(70))
    seo_description: Mapped[str | None] = mapped_column(String(160))
    # Lower-case, accent-free name and aliases, written by the importer.
    search_text: Mapped[str] = mapped_column(String(400))


class Continent(Base):
    __tablename__ = "continents"
    __table_args__ = (slugged("continent"),)

    id: Mapped[UUID] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(64), unique=True)
    name: Mapped[str] = mapped_column(String(80))
    rank: Mapped[int] = mapped_column(SmallInteger, server_default=text("100"))


class Region(Base):
    __tablename__ = "regions"
    __table_args__ = (slugged("region"),)

    id: Mapped[UUID] = mapped_column(primary_key=True)
    continent_id: Mapped[UUID] = mapped_column(ForeignKey("continents.id"), index=True)
    slug: Mapped[str] = mapped_column(String(64), unique=True)
    name: Mapped[str] = mapped_column(String(80))
    summary: Mapped[str | None] = mapped_column(String(200))
    rank: Mapped[int] = mapped_column(SmallInteger, server_default=text("100"))


class Country(Place, Base):
    __tablename__ = "countries"
    __table_args__ = (
        slugged("country"),
        *reviewed("country"),
        # /destinations/region/{slug} owns this path segment.
        CheckConstraint("slug <> 'region'", name="country_reserved"),
        CheckConstraint("iso2 ~ '^[A-Z]{2}$'", name="country_iso2"),
        Index("countries_listing", "status", "rank"),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True)
    continent_id: Mapped[UUID] = mapped_column(ForeignKey("continents.id"), index=True)
    region_id: Mapped[UUID | None] = mapped_column(ForeignKey("regions.id"), index=True)
    iso2: Mapped[str] = mapped_column(String(2), unique=True)
    slug: Mapped[str] = mapped_column(String(64), unique=True)
    name: Mapped[str] = mapped_column(String(80))
    capital: Mapped[str | None] = mapped_column(String(80))
    currencies: Mapped[list[str]] = mapped_column(ARRAY(String(3)), server_default=text("'{}'"))
    languages: Mapped[list[str]] = mapped_column(ARRAY(String(40)), server_default=text("'{}'"))
    time_zones: Mapped[list[str]] = mapped_column(ARRAY(String(40)), server_default=text("'{}'"))
    summary: Mapped[str] = mapped_column(String(200))
    introduction: Mapped[str | None] = mapped_column(Text)


class City(Place, Base):
    __tablename__ = "cities"
    __table_args__ = (
        slugged("city"),
        *reviewed("city"),
        CheckConstraint("kind IN ('city', 'area')", name="city_kind"),
        UniqueConstraint("country_id", "slug", name="city_slug_unique"),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True)
    country_id: Mapped[UUID] = mapped_column(ForeignKey("countries.id"))
    slug: Mapped[str] = mapped_column(String(64))
    name: Mapped[str] = mapped_column(String(80))
    kind: Mapped[str] = mapped_column(String(8), server_default="city")
    summary: Mapped[str] = mapped_column(String(200))
    introduction: Mapped[str | None] = mapped_column(Text)
    latitude: Mapped[Decimal | None] = mapped_column(Numeric(8, 5))
    longitude: Mapped[Decimal | None] = mapped_column(Numeric(8, 5))


class Attraction(Place, Base):
    __tablename__ = "attractions"
    __table_args__ = (
        slugged("attraction"),
        *reviewed("attraction"),
        UniqueConstraint("city_id", "slug", name="attraction_slug_unique"),
        CheckConstraint("official_url ~ '^https://'", name="attraction_url"),
        CheckConstraint(
            "num_nulls(opening_hours, entry_fees) = 2 OR visitor_verified_at IS NOT NULL",
            name="attraction_visitor_verified",
        ),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True)
    city_id: Mapped[UUID] = mapped_column(ForeignKey("cities.id"))
    slug: Mapped[str] = mapped_column(String(64))
    name: Mapped[str] = mapped_column(String(120))
    summary: Mapped[str] = mapped_column(String(200))
    description: Mapped[str | None] = mapped_column(Text)
    latitude: Mapped[Decimal | None] = mapped_column(Numeric(8, 5))
    longitude: Mapped[Decimal | None] = mapped_column(Numeric(8, 5))
    official_url: Mapped[str | None] = mapped_column(String(500))
    opening_hours: Mapped[str | None] = mapped_column(Text)
    entry_fees: Mapped[str | None] = mapped_column(Text)
    visitor_verified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class Category(Base):
    __tablename__ = "destination_categories"
    __table_args__ = (slugged("category"),)

    id: Mapped[UUID] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(64), unique=True)
    name: Mapped[str] = mapped_column(String(80))
    summary: Mapped[str] = mapped_column(String(200))
    rank: Mapped[int] = mapped_column(SmallInteger, server_default=text("100"))


class CategoryLink(Base):
    __tablename__ = "destination_category_links"
    __table_args__ = (
        owned("category_link", "country_id", "city_id", "attraction_id"),
        UniqueConstraint(
            "category_id",
            "country_id",
            "city_id",
            "attraction_id",
            name="category_link_unique",
            postgresql_nulls_not_distinct=True,
        ),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True)
    category_id: Mapped[UUID] = mapped_column(
        ForeignKey("destination_categories.id", ondelete="CASCADE")
    )
    country_id: Mapped[UUID | None] = place("countries")
    city_id: Mapped[UUID | None] = place("cities")
    attraction_id: Mapped[UUID | None] = place("attractions")
    rank: Mapped[int] = mapped_column(SmallInteger, server_default=text("100"))


class PlaceMedia(Base):
    __tablename__ = "destination_media"
    __table_args__ = (
        owned("destination_media", "country_id", "city_id", "attraction_id"),
        CheckConstraint("role IN ('hero', 'gallery')", name="destination_media_role"),
        CheckConstraint("sort_order >= 0", name="destination_media_order"),
        CheckConstraint(
            "focal_x BETWEEN 0 AND 100 AND focal_y BETWEEN 0 AND 100",
            name="destination_media_focal",
        ),
        UniqueConstraint(
            "media_id",
            "country_id",
            "city_id",
            "attraction_id",
            name="destination_media_unique",
            postgresql_nulls_not_distinct=True,
        ),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True)
    media_id: Mapped[UUID] = mapped_column(ForeignKey("media_assets.id"), index=True)
    country_id: Mapped[UUID | None] = place("countries")
    city_id: Mapped[UUID | None] = place("cities")
    attraction_id: Mapped[UUID | None] = place("attractions")
    role: Mapped[str] = mapped_column(String(8), server_default="gallery")
    sort_order: Mapped[int] = mapped_column(SmallInteger, server_default=text("0"))
    caption: Mapped[str | None] = mapped_column(String(200))
    focal_x: Mapped[int] = mapped_column(SmallInteger, server_default=text("50"))
    focal_y: Mapped[int] = mapped_column(SmallInteger, server_default=text("50"))


class Guide(Reviewed, Base):
    __tablename__ = "destination_guides"
    __table_args__ = (
        *reviewed("guide"),
        owned("guide", "country_id", "city_id", "attraction_id"),
        CheckConstraint(f"section IN {one_of(SECTIONS)}", name="guide_section"),
        CheckConstraint(f"locale ~ '{LOCALE}'", name="guide_locale"),
        # Entry rules depend on the traveller's passport, so visa text names who it applies to.
        CheckConstraint("section <> 'visa' OR audience IS NOT NULL", name="guide_visa_audience"),
        UniqueConstraint(
            "country_id",
            "city_id",
            "attraction_id",
            "section",
            "locale",
            name="guide_unique",
            postgresql_nulls_not_distinct=True,
        ),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True)
    country_id: Mapped[UUID | None] = place("countries")
    city_id: Mapped[UUID | None] = place("cities")
    attraction_id: Mapped[UUID | None] = place("attractions")
    section: Mapped[str] = mapped_column(String(24))
    locale: Mapped[str] = mapped_column(String(10), server_default="en")
    heading: Mapped[str | None] = mapped_column(String(120))
    body: Mapped[str] = mapped_column(Text)
    audience: Mapped[str | None] = mapped_column(String(120))


class Faq(Reviewed, Base):
    __tablename__ = "destination_faqs"
    __table_args__ = (
        *reviewed("faq"),
        owned("faq", "country_id", "city_id", "attraction_id"),
        CheckConstraint(f"locale ~ '{LOCALE}'", name="faq_locale"),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True)
    country_id: Mapped[UUID | None] = place("countries")
    city_id: Mapped[UUID | None] = place("cities")
    attraction_id: Mapped[UUID | None] = place("attractions")
    locale: Mapped[str] = mapped_column(String(10), server_default="en")
    question: Mapped[str] = mapped_column(String(200))
    answer: Mapped[str] = mapped_column(Text)


class Itinerary(Reviewed, Base):
    __tablename__ = "destination_itineraries"
    __table_args__ = (
        slugged("itinerary"),
        *reviewed("itinerary"),
        owned("itinerary", "country_id", "city_id"),
        CheckConstraint(f"locale ~ '{LOCALE}'", name="itinerary_locale"),
        CheckConstraint("duration_days BETWEEN 1 AND 60", name="itinerary_duration"),
        UniqueConstraint(
            "country_id",
            "city_id",
            "slug",
            name="itinerary_slug_unique",
            postgresql_nulls_not_distinct=True,
        ),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True)
    country_id: Mapped[UUID | None] = place("countries")
    city_id: Mapped[UUID | None] = place("cities")
    slug: Mapped[str] = mapped_column(String(64))
    locale: Mapped[str] = mapped_column(String(10), server_default="en")
    title: Mapped[str] = mapped_column(String(120))
    summary: Mapped[str] = mapped_column(String(200))
    duration_days: Mapped[int] = mapped_column(SmallInteger)


class ItineraryStop(Base):
    __tablename__ = "destination_itinerary_days"
    __table_args__ = (
        UniqueConstraint("itinerary_id", "day_number", name="destination_day_unique"),
        CheckConstraint("day_number BETWEEN 1 AND 60", name="destination_day_number"),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True)
    itinerary_id: Mapped[UUID] = mapped_column(
        ForeignKey("destination_itineraries.id", ondelete="CASCADE")
    )
    day_number: Mapped[int] = mapped_column(SmallInteger)
    title: Mapped[str] = mapped_column(String(120))
    description: Mapped[str | None] = mapped_column(Text)


class Airport(Base):
    __tablename__ = "destination_airports"
    __table_args__ = (CheckConstraint("iata ~ '^[A-Z]{3}$'", name="airport_iata"),)

    id: Mapped[UUID] = mapped_column(primary_key=True)
    iata: Mapped[str] = mapped_column(String(3), unique=True)
    name: Mapped[str] = mapped_column(String(120))
    country_id: Mapped[UUID] = mapped_column(ForeignKey("countries.id"), index=True)
    city_id: Mapped[UUID | None] = mapped_column(ForeignKey("cities.id"), index=True)
    rank: Mapped[int] = mapped_column(SmallInteger, server_default=text("100"))
    last_verified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class Office(Reviewed, Base):
    """A FastMyTrip branch. Not a claim that Americco has an office in every destination."""

    __tablename__ = "regional_offices"
    __table_args__ = (
        *reviewed("office"),
        CheckConstraint("operator IN ('fastmytrip')", name="office_operator"),
        CheckConstraint(
            "num_nulls(address, phone, email, hours) = 4 OR contact_verified_at IS NOT NULL",
            name="office_contact_verified",
        ),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True)
    country_id: Mapped[UUID] = mapped_column(ForeignKey("countries.id"), index=True)
    operator: Mapped[str] = mapped_column(String(16), server_default="fastmytrip")
    city: Mapped[str | None] = mapped_column(String(80))
    name: Mapped[str | None] = mapped_column(String(120))
    address: Mapped[str | None] = mapped_column(Text)
    phone: Mapped[str | None] = mapped_column(String(32))
    email: Mapped[str | None] = mapped_column(String(254))
    hours: Mapped[str | None] = mapped_column(Text)
    latitude: Mapped[Decimal | None] = mapped_column(Numeric(8, 5))
    longitude: Mapped[Decimal | None] = mapped_column(Numeric(8, 5))
    languages: Mapped[list[str]] = mapped_column(ARRAY(String(40)), server_default=text("'{}'"))
    contact_verified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class Source(Base):
    __tablename__ = "content_sources"
    __table_args__ = (
        CheckConstraint(f"subject_type IN {one_of(SUBJECTS)}", name="source_subject"),
        CheckConstraint(f"kind IN {one_of(SOURCE_KINDS)}", name="source_kind"),
        CheckConstraint("url ~ '^https://'", name="source_url"),
        CheckConstraint("kind = 'owner' OR url IS NOT NULL", name="source_url_required"),
        UniqueConstraint(
            "subject_type",
            "subject_id",
            "organization",
            "url",
            name="source_unique",
            postgresql_nulls_not_distinct=True,
        ),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True)
    subject_type: Mapped[str] = mapped_column(String(16))
    subject_id: Mapped[UUID]
    kind: Mapped[str] = mapped_column(String(24))
    organization: Mapped[str] = mapped_column(String(120))
    title: Mapped[str | None] = mapped_column(String(200))
    url: Mapped[str | None] = mapped_column(String(500))
    checked_on: Mapped[date] = mapped_column(Date)
    rank: Mapped[int] = mapped_column(SmallInteger, server_default=text("100"))


class Revision(Base):
    """Content history. `actor_id` gains a foreign key once AUTH-01 adds staff accounts."""

    __tablename__ = "content_revisions"
    __table_args__ = (
        CheckConstraint(f"subject_type IN {one_of(SUBJECTS)}", name="revision_subject"),
        CheckConstraint(f"status IN {one_of(STATUSES)}", name="revision_status"),
        Index("content_revisions_subject", "subject_type", "subject_id", "created_at"),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True)
    subject_type: Mapped[str] = mapped_column(String(16))
    subject_id: Mapped[UUID]
    status: Mapped[str] = mapped_column(String(16))
    snapshot: Mapped[dict[str, object]] = mapped_column(JSONB)
    note: Mapped[str | None] = mapped_column(String(200))
    actor_id: Mapped[UUID | None]
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
