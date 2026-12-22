"""Holiday catalogue: destinations, packages, itinerary days and photos (DATA-01)."""

import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import ARRAY

from alembic import op

revision = "0002"
down_revision = "0001"

SLUG = "^[a-z0-9]+(-[a-z0-9]+)*$"
SOURCES = "('sample', 'owner', 'fastmytrip')"
TABLES = ("media_assets", "destinations", "packages", "package_itinerary_days", "package_media")


def upgrade() -> None:
    op.create_table(
        "media_assets",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("storage_key", sa.String(64), nullable=False, unique=True),
        sa.Column("alt_text", sa.String(200), nullable=False),
        sa.Column("width", sa.Integer()),
        sa.Column("height", sa.Integer()),
        sa.Column("source", sa.String(200), nullable=False),
        sa.Column("licence", sa.String(200)),
        sa.Column("status", sa.String(16), nullable=False, server_default="active"),
        sa.CheckConstraint(f"storage_key ~ '{SLUG}'", name="media_key"),
        sa.CheckConstraint("status IN ('active', 'withdrawn')", name="media_status"),
        sa.CheckConstraint("width IS NULL OR width > 0", name="media_width"),
        sa.CheckConstraint("height IS NULL OR height > 0", name="media_height"),
    )
    op.create_table(
        "destinations",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("slug", sa.String(64), nullable=False, unique=True),
        sa.Column("name", sa.String(80), nullable=False),
        sa.Column("country", sa.String(80), nullable=False),
        sa.Column("region", sa.String(80), nullable=False),
        sa.Column("summary", sa.String(200), nullable=False),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("cover_media_id", sa.Uuid(), sa.ForeignKey("media_assets.id")),
        sa.Column("source", sa.String(16), nullable=False),
        sa.Column("rank", sa.SmallInteger(), nullable=False, server_default=sa.text("100")),
        sa.Column("published_at", sa.DateTime(timezone=True)),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()
        ),
        sa.CheckConstraint(f"slug ~ '{SLUG}'", name="destination_slug"),
        sa.CheckConstraint(f"source IN {SOURCES}", name="destination_source"),
    )
    op.create_table(
        "packages",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("destination_id", sa.Uuid(), sa.ForeignKey("destinations.id"), nullable=False),
        sa.Column("slug", sa.String(64), nullable=False, unique=True),
        sa.Column("title", sa.String(120), nullable=False),
        sa.Column("duration_days", sa.SmallInteger(), nullable=False),
        sa.Column("style", sa.String(16), nullable=False),
        sa.Column("overview", sa.Text(), nullable=False),
        sa.Column(
            "inclusions", ARRAY(sa.String(200)), nullable=False, server_default=sa.text("'{}'")
        ),
        sa.Column(
            "exclusions", ARRAY(sa.String(200)), nullable=False, server_default=sa.text("'{}'")
        ),
        sa.Column("starting_price_minor", sa.BigInteger()),
        sa.Column("currency", sa.String(3)),
        sa.Column("price_basis", sa.String(16)),
        sa.Column("valid_until", sa.DateTime(timezone=True)),
        sa.Column("verified_at", sa.DateTime(timezone=True)),
        sa.Column("source", sa.String(16), nullable=False),
        sa.Column("status", sa.String(16), nullable=False, server_default="draft"),
        sa.Column("rank", sa.SmallInteger(), nullable=False, server_default=sa.text("100")),
        sa.Column("published_at", sa.DateTime(timezone=True)),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()
        ),
        sa.CheckConstraint(f"slug ~ '{SLUG}'", name="package_slug"),
        sa.CheckConstraint(f"source IN {SOURCES}", name="package_source"),
        sa.CheckConstraint("duration_days BETWEEN 1 AND 60", name="package_duration"),
        sa.CheckConstraint(
            "style IN ('beach', 'mountains', 'culture', 'city')", name="package_style"
        ),
        sa.CheckConstraint("status IN ('draft', 'published', 'archived')", name="package_status"),
        sa.CheckConstraint(
            "status <> 'published' OR published_at IS NOT NULL", name="package_published"
        ),
        sa.CheckConstraint("starting_price_minor > 0", name="package_price"),
        sa.CheckConstraint("currency ~ '^[A-Z]{3}$'", name="package_currency"),
        sa.CheckConstraint(
            "price_basis IN ('per_person', 'per_room', 'package_total')", name="package_price_basis"
        ),
        sa.CheckConstraint(
            "num_nulls(starting_price_minor, currency, price_basis, valid_until, verified_at)"
            " IN (0, 5)",
            name="package_price_complete",
        ),
    )
    op.create_index("ix_packages_destination_id", "packages", ["destination_id"])
    op.create_index("packages_listing", "packages", ["status", "rank"])
    op.create_table(
        "package_itinerary_days",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column(
            "package_id",
            sa.Uuid(),
            sa.ForeignKey("packages.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("day_number", sa.SmallInteger(), nullable=False),
        sa.Column("title", sa.String(120), nullable=False),
        sa.Column("description", sa.Text()),
        sa.UniqueConstraint("package_id", "day_number", name="itinerary_day_unique"),
        sa.CheckConstraint("day_number BETWEEN 1 AND 60", name="itinerary_day_number"),
    )
    op.create_table(
        "package_media",
        sa.Column(
            "package_id",
            sa.Uuid(),
            sa.ForeignKey("packages.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column("sort_order", sa.SmallInteger(), primary_key=True),
        sa.Column("media_id", sa.Uuid(), sa.ForeignKey("media_assets.id"), nullable=False),
        sa.UniqueConstraint("package_id", "media_id", name="package_media_unique"),
        sa.CheckConstraint("sort_order >= 0", name="package_media_order"),
    )
    op.create_index("ix_package_media_media_id", "package_media", ["media_id"])
    for table in TABLES:
        op.execute(f"GRANT SELECT ON {table} TO americco_reader")
        op.execute(f"GRANT INSERT ON {table} TO americco_seed")


def downgrade() -> None:
    raise RuntimeError("Restore a reviewed backup to remove the catalogue")
