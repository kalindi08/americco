"""Richer unpublished package fields, interests and market price observations."""

import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import ARRAY, JSONB

from alembic import op

revision = "0016"
down_revision = "0015"

EDITORIAL = (
    "('research_draft', 'content_reviewed', 'pricing_pending', "
    "'pricing_approved', 'ready_for_publication')"
)
COMMERCIAL = "('pricing_pending', 'pricing_approved')"


def upgrade() -> None:
    op.add_column("packages", sa.Column("duration_nights", sa.SmallInteger()))
    op.add_column("packages", sa.Column("short_description", sa.String(280)))
    op.add_column("packages", sa.Column("start_place", sa.String(80)))
    op.add_column("packages", sa.Column("end_place", sa.String(80)))
    op.add_column("packages", sa.Column("route", sa.Text()))
    op.add_column(
        "packages",
        sa.Column("highlights", ARRAY(sa.String(200)), nullable=False, server_default="{}"),
    )
    op.add_column(
        "packages",
        sa.Column("interests", ARRAY(sa.String(40)), nullable=False, server_default="{}"),
    )
    op.add_column("packages", sa.Column("accommodation", sa.Text()))
    op.add_column("packages", sa.Column("meals", sa.Text()))
    op.add_column("packages", sa.Column("transport", sa.Text()))
    op.add_column(
        "packages",
        sa.Column(
            "optional_activities", ARRAY(sa.String(200)), nullable=False, server_default="{}"
        ),
    )
    op.add_column("packages", sa.Column("seasonal", sa.Text()))
    op.add_column(
        "packages",
        sa.Column("faqs", JSONB, nullable=False, server_default=sa.text("'[]'::jsonb")),
    )
    op.add_column(
        "packages",
        sa.Column(
            "editorial_status",
            sa.String(32),
            nullable=False,
            server_default="research_draft",
        ),
    )
    op.add_column(
        "packages",
        sa.Column(
            "commercial_status",
            sa.String(32),
            nullable=False,
            server_default="pricing_pending",
        ),
    )
    op.add_column("packages", sa.Column("last_verified_at", sa.DateTime(timezone=True)))
    op.add_column("packages", sa.Column("market_min_minor", sa.BigInteger()))
    op.add_column("packages", sa.Column("market_max_minor", sa.BigInteger()))
    op.add_column("packages", sa.Column("suggested_price_minor", sa.BigInteger()))
    op.add_column("packages", sa.Column("market_currency", sa.String(3)))
    op.add_column(
        "packages",
        sa.Column("content_locked", sa.Boolean(), nullable=False, server_default=sa.false()),
    )
    op.create_check_constraint(
        "package_nights",
        "packages",
        "duration_nights IS NULL OR duration_nights BETWEEN 0 AND 59",
    )
    op.create_check_constraint("package_editorial", "packages", f"editorial_status IN {EDITORIAL}")
    op.create_check_constraint(
        "package_commercial", "packages", f"commercial_status IN {COMMERCIAL}"
    )
    op.create_check_constraint(
        "package_market_currency",
        "packages",
        "market_currency IS NULL OR market_currency ~ '^[A-Z]{3}$'",
    )
    op.add_column("package_itinerary_days", sa.Column("location", sa.String(80)))
    op.add_column(
        "package_itinerary_days",
        sa.Column("activities", ARRAY(sa.String(200)), nullable=False, server_default="{}"),
    )
    op.add_column(
        "package_itinerary_days",
        sa.Column(
            "optional_activities", ARRAY(sa.String(200)), nullable=False, server_default="{}"
        ),
    )
    op.add_column("package_itinerary_days", sa.Column("meals", sa.String(200)))
    op.add_column("package_itinerary_days", sa.Column("accommodation", sa.String(200)))
    op.create_table(
        "package_price_observations",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column(
            "package_id",
            sa.Uuid(),
            sa.ForeignKey("packages.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("source_website", sa.String(120), nullable=False),
        sa.Column("source_url", sa.String(300), nullable=False),
        sa.Column("checked_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("currency", sa.String(3), nullable=False),
        sa.Column("displayed_price_minor", sa.BigInteger(), nullable=False),
        sa.Column("basis", sa.String(16), nullable=False),
        sa.Column("departure", sa.String(80)),
        sa.Column("duration_days", sa.SmallInteger()),
        sa.Column("travel_window", sa.String(120)),
        sa.Column("hotel_category", sa.String(80)),
        sa.Column("occupancy", sa.String(80)),
        sa.Column("flights_included", sa.Boolean()),
        sa.Column("taxes_included", sa.Boolean()),
        sa.Column("conditions", sa.Text()),
        sa.CheckConstraint("source_url ~ '^https://'", name="observation_url"),
        sa.CheckConstraint("currency ~ '^[A-Z]{3}$'", name="observation_currency"),
        sa.CheckConstraint("displayed_price_minor > 0", name="observation_price"),
        sa.CheckConstraint(
            "basis IN ('per_person', 'per_room', 'package_total', 'unknown')",
            name="observation_basis",
        ),
        sa.UniqueConstraint("package_id", "source_url", "checked_at", name="observation_unique"),
    )
    op.create_index(
        "package_price_observations_package", "package_price_observations", ["package_id"]
    )
    op.execute(
        "GRANT SELECT, INSERT, UPDATE, DELETE ON package_price_observations TO americco_staff"
    )
    op.execute(
        "GRANT SELECT, INSERT, UPDATE, DELETE ON package_price_observations TO americco_seed"
    )
    op.execute(
        "GRANT UPDATE (duration_nights, short_description, start_place, end_place, route, "
        "highlights, interests, accommodation, meals, transport, optional_activities, seasonal, "
        "faqs, editorial_status, commercial_status, last_verified_at, market_min_minor, "
        "market_max_minor, suggested_price_minor, market_currency, title, overview, "
        "duration_days, style, inclusions, exclusions, rank) ON packages TO americco_seed"
    )
    op.execute("GRANT SELECT (content_locked, source, status) ON packages TO americco_seed")
    op.execute("GRANT SELECT, INSERT, UPDATE, DELETE ON package_itinerary_days TO americco_seed")
    op.execute("GRANT SELECT, INSERT, DELETE ON package_media TO americco_seed")
    op.execute("GRANT SELECT, INSERT, DELETE ON package_category_links TO americco_seed")
    op.execute("GRANT SELECT ON audit_events TO americco_seed")


def downgrade() -> None:
    raise RuntimeError("Restore a reviewed backup to remove catalogue research fields")
