from datetime import datetime
from uuid import UUID

from sqlalchemy import (
    BigInteger,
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

from app.db.base import SLUG, Base
from app.destinations import models as destinations

__all__ = ["SLUG", "Base", "destinations"]

SOURCES = "('sample', 'owner', 'fastmytrip')"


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
    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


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


ENQUIRY_KINDS = "('flight', 'stay', 'bus')"
ENQUIRY_STATUSES = "('new', 'contacted', 'in_progress', 'resolved', 'closed')"


class Enquiry(Base):
    """Trip details stay readable for triage; name, contact and message are sealed."""

    __tablename__ = "enquiries"
    __table_args__ = (
        CheckConstraint(f"kind IN {ENQUIRY_KINDS}", name="enquiry_kind"),
        CheckConstraint(f"status IN {ENQUIRY_STATUSES}", name="enquiry_status"),
        CheckConstraint("retention_until > created_at", name="enquiry_retention"),
        Index("enquiries_retention", "retention_until"),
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
