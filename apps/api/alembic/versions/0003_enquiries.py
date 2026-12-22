"""Planner enquiries with sealed contact details (LEAD-01)."""

import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import JSONB

from alembic import op

revision = "0003"
down_revision = "0002"

KINDS = "('flight', 'stay', 'bus')"
STATUSES = "('new', 'contacted', 'in_progress', 'resolved', 'closed')"


def upgrade() -> None:
    op.create_table(
        "enquiries",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("kind", sa.String(16), nullable=False),
        sa.Column("trip", JSONB(), nullable=False),
        sa.Column("contact", sa.LargeBinary(), nullable=False),
        sa.Column("wrapped_key", sa.LargeBinary(), nullable=False),
        sa.Column("key_id", sa.String(32), nullable=False),
        sa.Column("consent_version", sa.String(32), nullable=False),
        sa.Column("status", sa.String(16), nullable=False, server_default="new"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("retention_until", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint(f"kind IN {KINDS}", name="enquiry_kind"),
        sa.CheckConstraint(f"status IN {STATUSES}", name="enquiry_status"),
        sa.CheckConstraint("retention_until > created_at", name="enquiry_retention"),
    )
    op.create_index("enquiries_retention", "enquiries", ["retention_until"])
    # The API may only add enquiries. The worker may only remove expired ones.
    op.execute("GRANT INSERT ON enquiries TO americco_intake")
    op.execute("GRANT SELECT (retention_until) ON enquiries TO americco_seed")
    op.execute("GRANT DELETE ON enquiries TO americco_seed")


def downgrade() -> None:
    raise RuntimeError("Restore a reviewed backup to remove enquiries")
