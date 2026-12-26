"""Callback enquiry kind for the public travel action dock."""

from alembic import op

revision = "0013"
down_revision = "0012"

KINDS = "('flight', 'stay', 'bus', 'holiday', 'package', 'customize', 'callback')"


def upgrade() -> None:
    op.drop_constraint("enquiry_kind", "enquiries", type_="check")
    op.create_check_constraint("enquiry_kind", "enquiries", f"kind IN {KINDS}")


def downgrade() -> None:
    raise RuntimeError("Restore a reviewed backup to remove callback enquiries")
