"""Destination catalogue: places, guides, airports, offices and sources (GEO-01)."""

from typing import Any

import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import ARRAY, JSONB

from alembic import op

revision = "0004"
down_revision = "0003"

SLUG = "^[a-z0-9]+(-[a-z0-9]+)*$"
LOCALE = "^[a-z]{2}(-[A-Z]{2})?$"
STATUSES = "('draft', 'review', 'published', 'archived')"
SOURCES = "('sample', 'editorial', 'owner')"
SECTIONS = (
    "('overview', 'best_time', 'climate', 'culture', 'cuisine', 'getting_around', "
    "'connectivity', 'visa', 'tips', 'things_to_do', 'food_and_drink', 'where_to_stay')"
)
SUBJECTS = "('country', 'city', 'attraction', 'guide', 'faq', 'itinerary', 'airport', 'office')"
SOURCE_KINDS = (
    "('official_tourism', 'government', 'immigration', 'attraction', 'open_data', 'owner')"
)
TABLES = (
    "continents",
    "regions",
    "countries",
    "cities",
    "attractions",
    "destination_categories",
    "destination_category_links",
    "destination_media",
    "destination_guides",
    "destination_faqs",
    "destination_itineraries",
    "destination_itinerary_days",
    "destination_airports",
    "regional_offices",
    "content_sources",
    "content_revisions",
)


def now() -> Any:
    return sa.text("now()")


def rank() -> sa.Column[Any]:
    return sa.Column("rank", sa.SmallInteger(), nullable=False, server_default=sa.text("100"))


def stamp(name: str) -> sa.Column[Any]:
    return sa.Column(name, sa.DateTime(timezone=True), nullable=False, server_default=now())


def reviewed(prefix: str) -> list[Any]:
    return [
        sa.Column("status", sa.String(16), nullable=False, server_default="draft"),
        sa.Column("source", sa.String(16), nullable=False),
        rank(),
        stamp("created_at"),
        stamp("updated_at"),
        sa.Column("published_at", sa.DateTime(timezone=True)),
        sa.Column("last_verified_at", sa.DateTime(timezone=True)),
        sa.CheckConstraint(f"status IN {STATUSES}", name=f"{prefix}_status"),
        sa.CheckConstraint(f"source IN {SOURCES}", name=f"{prefix}_source"),
        sa.CheckConstraint(
            "status <> 'published' OR (published_at IS NOT NULL AND last_verified_at IS NOT NULL)",
            name=f"{prefix}_published",
        ),
    ]


def place(prefix: str) -> list[Any]:
    return [
        sa.Column("featured", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("seo_title", sa.String(70)),
        sa.Column("seo_description", sa.String(160)),
        sa.Column("search_text", sa.String(400), nullable=False),
        sa.CheckConstraint(f"slug ~ '{SLUG}'", name=f"{prefix}_slug"),
        *reviewed(prefix),
    ]


OWNER = {"countries": "country_id", "cities": "city_id", "attractions": "attraction_id"}


def owners(*tables: str) -> list[sa.Column[Any]]:
    return [
        sa.Column(OWNER[table], sa.Uuid(), sa.ForeignKey(f"{table}.id", ondelete="CASCADE"))
        for table in tables
    ]


def owned(prefix: str, *columns: str) -> sa.CheckConstraint:
    return sa.CheckConstraint(f"num_nonnulls({', '.join(columns)}) = 1", name=f"{prefix}_owner")


def index_owners(table: str, *columns: str) -> None:
    for column in columns:
        op.create_index(f"ix_{table}_{column}", table, [column])


def coordinates() -> list[sa.Column[Any]]:
    return [sa.Column("latitude", sa.Numeric(8, 5)), sa.Column("longitude", sa.Numeric(8, 5))]


PLACES = ("countries", "cities", "attractions")
OWNER_COLUMNS = ("country_id", "city_id", "attraction_id")


def upgrade() -> None:
    op.create_table(
        "continents",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("slug", sa.String(64), nullable=False, unique=True),
        sa.Column("name", sa.String(80), nullable=False),
        rank(),
        sa.CheckConstraint(f"slug ~ '{SLUG}'", name="continent_slug"),
    )
    op.create_table(
        "regions",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("continent_id", sa.Uuid(), sa.ForeignKey("continents.id"), nullable=False),
        sa.Column("slug", sa.String(64), nullable=False, unique=True),
        sa.Column("name", sa.String(80), nullable=False),
        sa.Column("summary", sa.String(200)),
        rank(),
        sa.CheckConstraint(f"slug ~ '{SLUG}'", name="region_slug"),
    )
    op.create_index("ix_regions_continent_id", "regions", ["continent_id"])
    op.create_table(
        "countries",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("continent_id", sa.Uuid(), sa.ForeignKey("continents.id"), nullable=False),
        sa.Column("region_id", sa.Uuid(), sa.ForeignKey("regions.id")),
        sa.Column("iso2", sa.String(2), nullable=False, unique=True),
        sa.Column("slug", sa.String(64), nullable=False, unique=True),
        sa.Column("name", sa.String(80), nullable=False),
        sa.Column("capital", sa.String(80)),
        sa.Column("currencies", ARRAY(sa.String(3)), nullable=False, server_default="{}"),
        sa.Column("languages", ARRAY(sa.String(40)), nullable=False, server_default="{}"),
        sa.Column("time_zones", ARRAY(sa.String(40)), nullable=False, server_default="{}"),
        sa.Column("summary", sa.String(200), nullable=False),
        sa.Column("introduction", sa.Text()),
        *place("country"),
        sa.CheckConstraint("slug <> 'region'", name="country_reserved"),
        sa.CheckConstraint("iso2 ~ '^[A-Z]{2}$'", name="country_iso2"),
    )
    op.create_index("countries_listing", "countries", ["status", "rank"])
    index_owners("countries", "continent_id", "region_id")
    op.create_table(
        "cities",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("country_id", sa.Uuid(), sa.ForeignKey("countries.id"), nullable=False),
        sa.Column("slug", sa.String(64), nullable=False),
        sa.Column("name", sa.String(80), nullable=False),
        sa.Column("kind", sa.String(8), nullable=False, server_default="city"),
        sa.Column("summary", sa.String(200), nullable=False),
        sa.Column("introduction", sa.Text()),
        *coordinates(),
        *place("city"),
        sa.CheckConstraint("kind IN ('city', 'area')", name="city_kind"),
        sa.UniqueConstraint("country_id", "slug", name="city_slug_unique"),
    )
    op.create_table(
        "attractions",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("city_id", sa.Uuid(), sa.ForeignKey("cities.id"), nullable=False),
        sa.Column("slug", sa.String(64), nullable=False),
        sa.Column("name", sa.String(120), nullable=False),
        sa.Column("summary", sa.String(200), nullable=False),
        sa.Column("description", sa.Text()),
        *coordinates(),
        sa.Column("official_url", sa.String(500)),
        sa.Column("opening_hours", sa.Text()),
        sa.Column("entry_fees", sa.Text()),
        sa.Column("visitor_verified_at", sa.DateTime(timezone=True)),
        *place("attraction"),
        sa.UniqueConstraint("city_id", "slug", name="attraction_slug_unique"),
        sa.CheckConstraint("official_url ~ '^https://'", name="attraction_url"),
        sa.CheckConstraint(
            "num_nulls(opening_hours, entry_fees) = 2 OR visitor_verified_at IS NOT NULL",
            name="attraction_visitor_verified",
        ),
    )
    op.create_table(
        "destination_categories",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("slug", sa.String(64), nullable=False, unique=True),
        sa.Column("name", sa.String(80), nullable=False),
        sa.Column("summary", sa.String(200), nullable=False),
        rank(),
        sa.CheckConstraint(f"slug ~ '{SLUG}'", name="category_slug"),
    )
    op.create_table(
        "destination_category_links",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column(
            "category_id",
            sa.Uuid(),
            sa.ForeignKey("destination_categories.id", ondelete="CASCADE"),
            nullable=False,
        ),
        *owners(*PLACES),
        rank(),
        owned("category_link", *OWNER_COLUMNS),
        sa.UniqueConstraint(
            "category_id",
            *OWNER_COLUMNS,
            name="category_link_unique",
            postgresql_nulls_not_distinct=True,
        ),
    )
    index_owners("destination_category_links", *OWNER_COLUMNS)
    op.create_table(
        "destination_media",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("media_id", sa.Uuid(), sa.ForeignKey("media_assets.id"), nullable=False),
        *owners(*PLACES),
        sa.Column("role", sa.String(8), nullable=False, server_default="gallery"),
        sa.Column("sort_order", sa.SmallInteger(), nullable=False, server_default=sa.text("0")),
        sa.Column("caption", sa.String(200)),
        sa.Column("focal_x", sa.SmallInteger(), nullable=False, server_default=sa.text("50")),
        sa.Column("focal_y", sa.SmallInteger(), nullable=False, server_default=sa.text("50")),
        owned("destination_media", *OWNER_COLUMNS),
        sa.CheckConstraint("role IN ('hero', 'gallery')", name="destination_media_role"),
        sa.CheckConstraint("sort_order >= 0", name="destination_media_order"),
        sa.CheckConstraint(
            "focal_x BETWEEN 0 AND 100 AND focal_y BETWEEN 0 AND 100",
            name="destination_media_focal",
        ),
        sa.UniqueConstraint(
            "media_id",
            *OWNER_COLUMNS,
            name="destination_media_unique",
            postgresql_nulls_not_distinct=True,
        ),
    )
    index_owners("destination_media", "media_id", *OWNER_COLUMNS)
    op.create_table(
        "destination_guides",
        sa.Column("id", sa.Uuid(), primary_key=True),
        *owners(*PLACES),
        sa.Column("section", sa.String(24), nullable=False),
        sa.Column("locale", sa.String(10), nullable=False, server_default="en"),
        sa.Column("heading", sa.String(120)),
        sa.Column("body", sa.Text(), nullable=False),
        sa.Column("audience", sa.String(120)),
        *reviewed("guide"),
        owned("guide", *OWNER_COLUMNS),
        sa.CheckConstraint(f"section IN {SECTIONS}", name="guide_section"),
        sa.CheckConstraint(f"locale ~ '{LOCALE}'", name="guide_locale"),
        sa.CheckConstraint("section <> 'visa' OR audience IS NOT NULL", name="guide_visa_audience"),
        sa.UniqueConstraint(
            *OWNER_COLUMNS,
            "section",
            "locale",
            name="guide_unique",
            postgresql_nulls_not_distinct=True,
        ),
    )
    index_owners("destination_guides", *OWNER_COLUMNS)
    op.create_table(
        "destination_faqs",
        sa.Column("id", sa.Uuid(), primary_key=True),
        *owners(*PLACES),
        sa.Column("locale", sa.String(10), nullable=False, server_default="en"),
        sa.Column("question", sa.String(200), nullable=False),
        sa.Column("answer", sa.Text(), nullable=False),
        *reviewed("faq"),
        owned("faq", *OWNER_COLUMNS),
        sa.CheckConstraint(f"locale ~ '{LOCALE}'", name="faq_locale"),
    )
    index_owners("destination_faqs", *OWNER_COLUMNS)
    op.create_table(
        "destination_itineraries",
        sa.Column("id", sa.Uuid(), primary_key=True),
        *owners("countries", "cities"),
        sa.Column("slug", sa.String(64), nullable=False),
        sa.Column("locale", sa.String(10), nullable=False, server_default="en"),
        sa.Column("title", sa.String(120), nullable=False),
        sa.Column("summary", sa.String(200), nullable=False),
        sa.Column("duration_days", sa.SmallInteger(), nullable=False),
        *reviewed("itinerary"),
        owned("itinerary", "country_id", "city_id"),
        sa.CheckConstraint(f"slug ~ '{SLUG}'", name="itinerary_slug"),
        sa.CheckConstraint(f"locale ~ '{LOCALE}'", name="itinerary_locale"),
        sa.CheckConstraint("duration_days BETWEEN 1 AND 60", name="itinerary_duration"),
        sa.UniqueConstraint(
            "country_id",
            "city_id",
            "slug",
            name="itinerary_slug_unique",
            postgresql_nulls_not_distinct=True,
        ),
    )
    index_owners("destination_itineraries", "country_id", "city_id")
    op.create_table(
        "destination_itinerary_days",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column(
            "itinerary_id",
            sa.Uuid(),
            sa.ForeignKey("destination_itineraries.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("day_number", sa.SmallInteger(), nullable=False),
        sa.Column("title", sa.String(120), nullable=False),
        sa.Column("description", sa.Text()),
        sa.UniqueConstraint("itinerary_id", "day_number", name="destination_day_unique"),
        sa.CheckConstraint("day_number BETWEEN 1 AND 60", name="destination_day_number"),
    )
    op.create_table(
        "destination_airports",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("iata", sa.String(3), nullable=False, unique=True),
        sa.Column("name", sa.String(120), nullable=False),
        sa.Column("country_id", sa.Uuid(), sa.ForeignKey("countries.id"), nullable=False),
        sa.Column("city_id", sa.Uuid(), sa.ForeignKey("cities.id")),
        rank(),
        sa.Column("last_verified_at", sa.DateTime(timezone=True)),
        stamp("created_at"),
        sa.CheckConstraint("iata ~ '^[A-Z]{3}$'", name="airport_iata"),
    )
    index_owners("destination_airports", "country_id", "city_id")
    op.create_table(
        "regional_offices",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("country_id", sa.Uuid(), sa.ForeignKey("countries.id"), nullable=False),
        sa.Column("operator", sa.String(16), nullable=False, server_default="fastmytrip"),
        sa.Column("city", sa.String(80)),
        sa.Column("name", sa.String(120)),
        sa.Column("address", sa.Text()),
        sa.Column("phone", sa.String(32)),
        sa.Column("email", sa.String(254)),
        sa.Column("hours", sa.Text()),
        *coordinates(),
        sa.Column("languages", ARRAY(sa.String(40)), nullable=False, server_default="{}"),
        sa.Column("contact_verified_at", sa.DateTime(timezone=True)),
        *reviewed("office"),
        sa.CheckConstraint("operator IN ('fastmytrip')", name="office_operator"),
        sa.CheckConstraint(
            "num_nulls(address, phone, email, hours) = 4 OR contact_verified_at IS NOT NULL",
            name="office_contact_verified",
        ),
    )
    index_owners("regional_offices", "country_id")
    op.create_table(
        "content_sources",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("subject_type", sa.String(16), nullable=False),
        sa.Column("subject_id", sa.Uuid(), nullable=False),
        sa.Column("kind", sa.String(24), nullable=False),
        sa.Column("organization", sa.String(120), nullable=False),
        sa.Column("title", sa.String(200)),
        sa.Column("url", sa.String(500)),
        sa.Column("checked_on", sa.Date(), nullable=False),
        rank(),
        sa.CheckConstraint(f"subject_type IN {SUBJECTS}", name="source_subject"),
        sa.CheckConstraint(f"kind IN {SOURCE_KINDS}", name="source_kind"),
        sa.CheckConstraint("url ~ '^https://'", name="source_url"),
        sa.CheckConstraint("kind = 'owner' OR url IS NOT NULL", name="source_url_required"),
        sa.UniqueConstraint(
            "subject_type",
            "subject_id",
            "organization",
            "url",
            name="source_unique",
            postgresql_nulls_not_distinct=True,
        ),
    )
    op.create_table(
        "content_revisions",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("subject_type", sa.String(16), nullable=False),
        sa.Column("subject_id", sa.Uuid(), nullable=False),
        sa.Column("status", sa.String(16), nullable=False),
        sa.Column("snapshot", JSONB(), nullable=False),
        sa.Column("note", sa.String(200)),
        sa.Column("actor_id", sa.Uuid()),
        stamp("created_at"),
        sa.CheckConstraint(f"subject_type IN {SUBJECTS}", name="revision_subject"),
        sa.CheckConstraint(f"status IN {STATUSES}", name="revision_status"),
    )
    op.create_index(
        "content_revisions_subject",
        "content_revisions",
        ["subject_type", "subject_id", "created_at"],
    )

    op.add_column("media_assets", sa.Column("creator", sa.String(200)))
    op.add_column("packages", sa.Column("country_id", sa.Uuid()))
    op.add_column("packages", sa.Column("city_id", sa.Uuid()))
    op.alter_column("packages", "destination_id", existing_type=sa.Uuid(), nullable=True)
    op.create_foreign_key(
        "packages_country_id_fkey", "packages", "countries", ["country_id"], ["id"]
    )
    op.create_foreign_key("packages_city_id_fkey", "packages", "cities", ["city_id"], ["id"])
    index_owners("packages", "country_id", "city_id")

    for table in TABLES:
        op.execute(f"GRANT SELECT ON {table} TO americco_reader")
        op.execute(f"GRANT INSERT ON {table} TO americco_seed")
    # The development seed links sample holidays to their country and city on existing volumes.
    op.execute("GRANT SELECT (id, slug, country_id, city_id) ON packages TO americco_seed")
    op.execute("GRANT UPDATE (country_id, city_id) ON packages TO americco_seed")


def downgrade() -> None:
    raise RuntimeError("Restore a reviewed backup to remove the destination catalogue")
