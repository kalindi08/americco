"""Add an editorial featured flag and classify labelled sample packages."""

import sqlalchemy as sa

from alembic import op

revision = "0011"
down_revision = "0010"

SAMPLE_CATEGORIES = (
    ("island-days-in-krabi", "international"),
    ("temples-and-terraces-of-bali", "international"),
    ("swiss-valleys-by-rail", "international"),
    ("rajasthan-in-colour", "india"),
    ("dubai-creek-to-coast", "international"),
    ("the-valleys-of-cappadocia", "international"),
    ("forts-of-rajasthan-draft", "india"),
)
FEATURED_SAMPLES = (
    "island-days-in-krabi",
    "temples-and-terraces-of-bali",
    "swiss-valleys-by-rail",
    "rajasthan-in-colour",
    "dubai-creek-to-coast",
    "the-valleys-of-cappadocia",
)


def upgrade() -> None:
    op.add_column(
        "packages",
        sa.Column("featured", sa.Boolean(), nullable=False, server_default=sa.false()),
    )
    op.create_index("packages_featured", "packages", ["featured", "status", "rank"])
    bind = op.get_bind()
    for slug, category in SAMPLE_CATEGORIES:
        bind.execute(
            sa.text(
                """
                INSERT INTO package_category_links (package_id, category_id)
                SELECT packages.id, package_categories.id
                FROM packages, package_categories
                WHERE packages.slug = :slug AND package_categories.slug = :category
                ON CONFLICT DO NOTHING
                """
            ),
            {"slug": slug, "category": category},
        )
    for slug in FEATURED_SAMPLES:
        bind.execute(
            sa.text(
                """
                UPDATE packages
                SET featured = true
                WHERE slug = :slug AND source = 'sample' AND status = 'published'
                """
            ),
            {"slug": slug},
        )


def downgrade() -> None:
    raise RuntimeError("Restore a reviewed backup to remove package featured status")
