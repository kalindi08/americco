from datetime import datetime
from uuid import UUID

from sqlalchemy import (
    BigInteger,
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    LargeBinary,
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

from app.auth import models as auth
from app.db.base import SLUG, Base
from app.destinations import models as destinations

__all__ = ["SLUG", "Base", "auth", "destinations"]

SOURCES = "('sample', 'owner', 'fastmytrip', 'research')"
PACKAGE_CATEGORIES = ("israel", "india", "international", "pilgrimage")


class Service(Base):
    __tablename__ = "services"
    __table_args__ = (CheckConstraint("slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'", name="service_slug"),)

    id: Mapped[UUID] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(64), unique=True)
    enabled: Mapped[bool] = mapped_column(server_default=false())


class Media(Base):
    __tablename__ = "media_assets"
    __table_args__ = (
        CheckConstraint(f"storage_key ~ '{SLUG}'", name="media_key"),
        CheckConstraint("status IN ('active', 'withdrawn')", name="media_status"),
        CheckConstraint("width IS NULL OR width > 0", name="media_width"),
        CheckConstraint("height IS NULL OR height > 0", name="media_height"),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True)
    storage_key: Mapped[str] = mapped_column(String(64), unique=True)
    alt_text: Mapped[str] = mapped_column(String(200))
    width: Mapped[int | None]
    height: Mapped[int | None]
    source: Mapped[str] = mapped_column(String(200))
    licence: Mapped[str | None] = mapped_column(String(200))
    creator: Mapped[str | None] = mapped_column(String(200))
    status: Mapped[str] = mapped_column(String(16), server_default="active")


class Destination(Base):
    """Flat sample places from migration 0002, replaced by countries and cities (GEO-01)."""

    __tablename__ = "destinations"
    __table_args__ = (
        CheckConstraint(f"slug ~ '{SLUG}'", name="destination_slug"),
        CheckConstraint(f"source IN {SOURCES}", name="destination_source"),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(64), unique=True)
    name: Mapped[str] = mapped_column(String(80))
    country: Mapped[str] = mapped_column(String(80))
    region: Mapped[str] = mapped_column(String(80))
    summary: Mapped[str] = mapped_column(String(200))
    description: Mapped[str] = mapped_column(Text)
    cover_media_id: Mapped[UUID | None] = mapped_column(ForeignKey("media_assets.id"))
    source: Mapped[str] = mapped_column(String(16))
    rank: Mapped[int] = mapped_column(SmallInteger, server_default=text("100"))
    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class Package(Base):
    __tablename__ = "packages"
    __table_args__ = (
        CheckConstraint(f"slug ~ '{SLUG}'", name="package_slug"),
        CheckConstraint(f"source IN {SOURCES}", name="package_source"),
        CheckConstraint("duration_days BETWEEN 1 AND 60", name="package_duration"),
        CheckConstraint("style IN ('beach', 'mountains', 'culture', 'city')", name="package_style"),
        CheckConstraint("status IN ('draft', 'published', 'archived')", name="package_status"),
        CheckConstraint(
            "status <> 'published' OR published_at IS NOT NULL", name="package_published"
        ),
        CheckConstraint("starting_price_minor > 0", name="package_price"),
        CheckConstraint("currency ~ '^[A-Z]{3}$'", name="package_currency"),
        CheckConstraint(
            "price_basis IN ('per_person', 'per_room', 'package_total')", name="package_price_basis"
        ),
        # A price is shown only with its currency, basis, validity and verification.
        CheckConstraint(
            "num_nulls(starting_price_minor, currency, price_basis, valid_until, verified_at)"
            " IN (0, 5)",
            name="package_price_complete",
        ),
        Index("packages_listing", "status", "rank"),
        Index("packages_featured", "featured", "status", "rank"),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True)
    destination_id: Mapped[UUID | None] = mapped_column(ForeignKey("destinations.id"), index=True)
    country_id: Mapped[UUID | None] = mapped_column(ForeignKey("countries.id"), index=True)
    city_id: Mapped[UUID | None] = mapped_column(ForeignKey("cities.id"), index=True)
    slug: Mapped[str] = mapped_column(String(64), unique=True)
    title: Mapped[str] = mapped_column(String(120))
    duration_days: Mapped[int] = mapped_column(SmallInteger)
    style: Mapped[str] = mapped_column(String(16))
    overview: Mapped[str] = mapped_column(Text)
    inclusions: Mapped[list[str]] = mapped_column(ARRAY(String(200)), server_default=text("'{}'"))
    exclusions: Mapped[list[str]] = mapped_column(ARRAY(String(200)), server_default=text("'{}'"))
    starting_price_minor: Mapped[int | None] = mapped_column(BigInteger)
    currency: Mapped[str | None] = mapped_column(String(3))
    price_basis: Mapped[str | None] = mapped_column(String(16))
    valid_until: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    verified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    source: Mapped[str] = mapped_column(String(16))
    status: Mapped[str] = mapped_column(String(16), server_default="draft")
    rank: Mapped[int] = mapped_column(SmallInteger, server_default=text("100"))
    featured: Mapped[bool] = mapped_column(Boolean, server_default=text("false"))
    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    researched_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    source_urls: Mapped[list[str]] = mapped_column(ARRAY(String(300)), server_default=text("'{}'"))
    duration_nights: Mapped[int | None] = mapped_column(SmallInteger)
    short_description: Mapped[str | None] = mapped_column(String(280))
    start_place: Mapped[str | None] = mapped_column(String(80))
    end_place: Mapped[str | None] = mapped_column(String(80))
    route: Mapped[str | None] = mapped_column(Text)
    highlights: Mapped[list[str]] = mapped_column(ARRAY(String(200)), server_default=text("'{}'"))
    interests: Mapped[list[str]] = mapped_column(ARRAY(String(40)), server_default=text("'{}'"))
    accommodation: Mapped[str | None] = mapped_column(Text)
    meals: Mapped[str | None] = mapped_column(Text)
    transport: Mapped[str | None] = mapped_column(Text)
    optional_activities: Mapped[list[str]] = mapped_column(
        ARRAY(String(200)), server_default=text("'{}'")
    )
    seasonal: Mapped[str | None] = mapped_column(Text)
    faqs: Mapped[list[dict[str, str]]] = mapped_column(JSONB, server_default=text("'[]'::jsonb"))
    editorial_status: Mapped[str] = mapped_column(String(32), server_default="research_draft")
    commercial_status: Mapped[str] = mapped_column(String(32), server_default="pricing_pending")
    last_verified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    market_min_minor: Mapped[int | None] = mapped_column(BigInteger)
    market_max_minor: Mapped[int | None] = mapped_column(BigInteger)
    suggested_price_minor: Mapped[int | None] = mapped_column(BigInteger)
    market_currency: Mapped[str | None] = mapped_column(String(3))
    content_locked: Mapped[bool] = mapped_column(Boolean, server_default=text("false"))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class PackageCategory(Base):
    __tablename__ = "package_categories"
    __table_args__ = (
        CheckConstraint(f"slug ~ '{SLUG}'", name="package_category_slug"),
        CheckConstraint(f"slug IN {PACKAGE_CATEGORIES}", name="package_category_known"),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(64), unique=True)
    name: Mapped[str] = mapped_column(String(80))


class PackageCategoryLink(Base):
    __tablename__ = "package_category_links"

    package_id: Mapped[UUID] = mapped_column(
        ForeignKey("packages.id", ondelete="CASCADE"), primary_key=True
    )
    category_id: Mapped[UUID] = mapped_column(ForeignKey("package_categories.id"), primary_key=True)


class ItineraryDay(Base):
    __tablename__ = "package_itinerary_days"
    __table_args__ = (
        UniqueConstraint("package_id", "day_number", name="itinerary_day_unique"),
        CheckConstraint("day_number BETWEEN 1 AND 60", name="itinerary_day_number"),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True)
    package_id: Mapped[UUID] = mapped_column(ForeignKey("packages.id", ondelete="CASCADE"))
    day_number: Mapped[int] = mapped_column(SmallInteger)
    title: Mapped[str] = mapped_column(String(120))
    description: Mapped[str | None] = mapped_column(Text)
    location: Mapped[str | None] = mapped_column(String(80))
    activities: Mapped[list[str]] = mapped_column(ARRAY(String(200)), server_default=text("'{}'"))
    optional_activities: Mapped[list[str]] = mapped_column(
        ARRAY(String(200)), server_default=text("'{}'")
    )
    meals: Mapped[str | None] = mapped_column(String(200))
    accommodation: Mapped[str | None] = mapped_column(String(200))


class PackagePriceObservation(Base):
    __tablename__ = "package_price_observations"
    __table_args__ = (
        UniqueConstraint("package_id", "source_url", "checked_at", name="observation_unique"),
        CheckConstraint("source_url ~ '^https://'", name="observation_url"),
        CheckConstraint("currency ~ '^[A-Z]{3}$'", name="observation_currency"),
        CheckConstraint("displayed_price_minor > 0", name="observation_price"),
        CheckConstraint(
            "basis IN ('per_person', 'per_room', 'package_total', 'unknown')",
            name="observation_basis",
        ),
        Index("package_price_observations_package", "package_id"),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True)
    package_id: Mapped[UUID] = mapped_column(ForeignKey("packages.id", ondelete="CASCADE"))
    source_website: Mapped[str] = mapped_column(String(120))
    source_url: Mapped[str] = mapped_column(String(300))
    checked_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    currency: Mapped[str] = mapped_column(String(3))
    displayed_price_minor: Mapped[int] = mapped_column(BigInteger)
    basis: Mapped[str] = mapped_column(String(16))
    departure: Mapped[str | None] = mapped_column(String(80))
    duration_days: Mapped[int | None] = mapped_column(SmallInteger)
    travel_window: Mapped[str | None] = mapped_column(String(120))
    hotel_category: Mapped[str | None] = mapped_column(String(80))
    occupancy: Mapped[str | None] = mapped_column(String(80))
    flights_included: Mapped[bool | None] = mapped_column(Boolean)
    taxes_included: Mapped[bool | None] = mapped_column(Boolean)
    conditions: Mapped[str | None] = mapped_column(Text)


class PackageMedia(Base):
    __tablename__ = "package_media"
    __table_args__ = (
        UniqueConstraint("package_id", "media_id", name="package_media_unique"),
        CheckConstraint("sort_order >= 0", name="package_media_order"),
    )

    package_id: Mapped[UUID] = mapped_column(
        ForeignKey("packages.id", ondelete="CASCADE"), primary_key=True
    )
    sort_order: Mapped[int] = mapped_column(SmallInteger, primary_key=True)
    media_id: Mapped[UUID] = mapped_column(ForeignKey("media_assets.id"), index=True)


ENQUIRY_KINDS = "('flight', 'stay', 'bus', 'holiday', 'package', 'customize', 'callback')"
ENQUIRY_STATUSES = "('new', 'contacted', 'in_progress', 'resolved', 'closed')"


class Enquiry(Base):
    """Trip details stay readable for triage; name, contact and message are sealed."""

    __tablename__ = "enquiries"
    __table_args__ = (
        CheckConstraint(f"kind IN {ENQUIRY_KINDS}", name="enquiry_kind"),
        CheckConstraint(f"status IN {ENQUIRY_STATUSES}", name="enquiry_status"),
        CheckConstraint("retention_until > created_at", name="enquiry_retention"),
        Index("enquiries_retention", "retention_until"),
        UniqueConstraint("idempotency_key", name="enquiries_idempotency"),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True)
    kind: Mapped[str] = mapped_column(String(16))
    trip: Mapped[dict[str, object]] = mapped_column(JSONB)
    contact: Mapped[bytes] = mapped_column(LargeBinary)
    wrapped_key: Mapped[bytes] = mapped_column(LargeBinary)
    key_id: Mapped[str] = mapped_column(String(32))
    consent_version: Mapped[str] = mapped_column(String(32))
    status: Mapped[str] = mapped_column(String(16), server_default="new")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    retention_until: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    idempotency_key: Mapped[UUID | None] = mapped_column(nullable=True)


NEWSLETTER_STATUSES = "('active', 'unsubscribed')"


class NewsletterSubscriber(Base):
    """Sealed newsletter email. Lookup uses a keyed hash, never the plaintext address."""

    __tablename__ = "newsletter_subscribers"
    __table_args__ = (
        CheckConstraint(f"status IN {NEWSLETTER_STATUSES}", name="newsletter_status"),
        CheckConstraint("retention_until > created_at", name="newsletter_retention"),
        UniqueConstraint("email_hash", name="newsletter_email_hash"),
        UniqueConstraint("unsubscribe_token_hash", name="newsletter_token_hash"),
        Index("newsletter_retention", "retention_until"),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True)
    email_hash: Mapped[bytes] = mapped_column(LargeBinary)
    email: Mapped[bytes] = mapped_column(LargeBinary)
    wrapped_key: Mapped[bytes] = mapped_column(LargeBinary)
    key_id: Mapped[str] = mapped_column(String(32))
    consent_version: Mapped[str] = mapped_column(String(32))
    consent_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    status: Mapped[str] = mapped_column(String(16), server_default="active")
    unsubscribe_token_hash: Mapped[bytes] = mapped_column(LargeBinary)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    unsubscribed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    retention_until: Mapped[datetime] = mapped_column(DateTime(timezone=True))


AFFILIATION_TYPES = (
    "('accreditation', 'membership', 'certification', 'partnership', "
    "'exhibition', 'review_profile')"
)
AFFILIATION_ENTITIES = "('americco', 'fastmytrip')"
AFFILIATION_VERIFY = "('unverified', 'verified', 'rejected')"
AFFILIATION_STATUSES = "('draft', 'published')"


class Affiliation(Base):
    """Verified recognition marks. Public reads hide evidence and unpublished rows."""

    __tablename__ = "affiliations"
    __table_args__ = (
        CheckConstraint("slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'", name="affiliation_slug"),
        CheckConstraint(f"affiliation_type IN {AFFILIATION_TYPES}", name="affiliation_type"),
        CheckConstraint(f"affiliated_entity IN {AFFILIATION_ENTITIES}", name="affiliation_entity"),
        CheckConstraint(f"verification_status IN {AFFILIATION_VERIFY}", name="affiliation_verify"),
        CheckConstraint(f"status IN {AFFILIATION_STATUSES}", name="affiliation_status"),
        CheckConstraint("display_order >= 0", name="affiliation_order"),
        UniqueConstraint("slug", name="affiliation_slug_unique"),
        Index("affiliation_public", "status", "verification_status", "display_order"),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(64))
    organization_name: Mapped[str] = mapped_column(String(120))
    logo_path: Mapped[str] = mapped_column(String(180))
    alt_text: Mapped[str] = mapped_column(String(160))
    affiliation_type: Mapped[str] = mapped_column(String(24))
    affiliated_entity: Mapped[str] = mapped_column(String(16))
    verification_status: Mapped[str] = mapped_column(String(16))
    evidence_ref: Mapped[str] = mapped_column(String(240))
    logo_usage_authorized: Mapped[bool] = mapped_column(Boolean)
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    display_order: Mapped[int] = mapped_column(SmallInteger)
    status: Mapped[str] = mapped_column(String(16), server_default="draft")
    public_url: Mapped[str | None] = mapped_column(String(300))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
