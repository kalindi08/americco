"""Affiliation records for verified recognition marks."""

import sqlalchemy as sa

from alembic import op

revision = "0015"
down_revision = "0014"

TYPES = (
    "('accreditation', 'membership', 'certification', 'partnership', "
    "'exhibition', 'review_profile')"
)
ENTITIES = "('americco', 'fastmytrip')"
VERIFY = "('unverified', 'verified', 'rejected')"
STATUSES = "('draft', 'published')"


def upgrade() -> None:
    op.create_table(
        "affiliations",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("slug", sa.String(64), nullable=False),
        sa.Column("organization_name", sa.String(120), nullable=False),
        sa.Column("logo_path", sa.String(180), nullable=False),
        sa.Column("alt_text", sa.String(160), nullable=False),
        sa.Column("affiliation_type", sa.String(24), nullable=False),
        sa.Column("affiliated_entity", sa.String(16), nullable=False),
        sa.Column("verification_status", sa.String(16), nullable=False),
        sa.Column("evidence_ref", sa.String(240), nullable=False),
        sa.Column("logo_usage_authorized", sa.Boolean(), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("display_order", sa.SmallInteger(), nullable=False),
        sa.Column("status", sa.String(16), nullable=False, server_default="draft"),
        sa.Column("public_url", sa.String(300), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'", name="affiliation_slug"),
        sa.CheckConstraint(f"affiliation_type IN {TYPES}", name="affiliation_type"),
        sa.CheckConstraint(f"affiliated_entity IN {ENTITIES}", name="affiliation_entity"),
        sa.CheckConstraint(f"verification_status IN {VERIFY}", name="affiliation_verify"),
        sa.CheckConstraint(f"status IN {STATUSES}", name="affiliation_status"),
        sa.CheckConstraint("display_order >= 0", name="affiliation_order"),
        sa.CheckConstraint(
            "logo_path ~ '^/affiliations/[a-z0-9]+(-[a-z0-9]+)*\\.(svg|png|webp)$'",
            name="affiliation_logo_path",
        ),
        sa.CheckConstraint(
            "public_url IS NULL OR public_url ~ '^https://'",
            name="affiliation_public_url",
        ),
        sa.UniqueConstraint("slug", name="affiliation_slug_unique"),
    )
    op.create_index(
        "affiliation_public",
        "affiliations",
        ["status", "verification_status", "display_order"],
    )
    op.execute("GRANT SELECT ON affiliations TO americco_reader")
    op.execute("GRANT SELECT ON affiliations TO americco_staff")


def downgrade() -> None:
    raise RuntimeError("Restore a reviewed backup to remove affiliation records")
