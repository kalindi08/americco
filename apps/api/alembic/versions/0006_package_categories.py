"""Four package categories, research provenance and staff catalogue writes."""

import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import ARRAY

from alembic import op

revision = "0006"
down_revision = "0005"

CATEGORIES = (
    ("israel", "Israel Packages"),
    ("india", "India Tour Packages"),
    ("international", "International Packages"),
    ("pilgrimage", "Pilgrimage Packages"),
)
TABLES = ("package_categories", "package_category_links")


def upgrade() -> None:
    op.drop_constraint("package_source", "packages", type_="check")
    op.create_check_constraint(
        "package_source",
        "packages",
        "source IN ('sample', 'owner', 'fastmytrip', 'research')",
    )
    op.add_column("packages", sa.Column("researched_at", sa.DateTime(timezone=True)))
    op.add_column(
        "packages",
        sa.Column("source_urls", ARRAY(sa.String(300)), nullable=False, server_default="{}"),
    )
    op.create_table(
        "package_categories",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("slug", sa.String(64), nullable=False, unique=True),
        sa.Column("name", sa.String(80), nullable=False),
        sa.CheckConstraint("slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'", name="package_category_slug"),
    )
    op.create_table(
        "package_category_links",
        sa.Column(
            "package_id",
            sa.Uuid(),
            sa.ForeignKey("packages.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column(
            "category_id",
            sa.Uuid(),
            sa.ForeignKey("package_categories.id"),
            primary_key=True,
        ),
    )
    categories = sa.table(
        "package_categories",
        sa.column("id", sa.Uuid()),
        sa.column("slug", sa.String()),
        sa.column("name", sa.String()),
    )
    from uuid import UUID, uuid5

    namespace = UUID("6f1f6d1e-6a3c-4f0e-9a51-1d0f2b7c9e40")
    op.bulk_insert(
        categories,
        [
            {"id": uuid5(namespace, f"package-category:{slug}"), "slug": slug, "name": name}
            for slug, name in CATEGORIES
        ],
    )
    for table in TABLES:
        op.execute(f"GRANT SELECT ON {table} TO americco_reader")
        op.execute(f"GRANT INSERT ON {table} TO americco_seed")
        op.execute(f"GRANT SELECT, INSERT, UPDATE, DELETE ON {table} TO americco_staff")
    op.execute("GRANT SELECT ON packages TO americco_staff")
    op.execute("GRANT SELECT, UPDATE ON packages TO americco_staff")
    op.execute("GRANT SELECT, INSERT, UPDATE, DELETE ON package_itinerary_days TO americco_staff")
    op.execute("GRANT SELECT, INSERT, UPDATE, DELETE ON package_media TO americco_staff")
    op.execute("GRANT SELECT ON media_assets TO americco_staff")
    op.execute("GRANT SELECT ON countries TO americco_staff")
    op.execute("GRANT SELECT ON cities TO americco_staff")
    op.execute("GRANT SELECT ON enquiries TO americco_staff")
    op.execute("GRANT UPDATE (status) ON enquiries TO americco_staff")
    op.execute("GRANT INSERT ON package_category_links TO americco_seed")


def downgrade() -> None:
    raise RuntimeError("Restore a reviewed backup to remove package categories")
