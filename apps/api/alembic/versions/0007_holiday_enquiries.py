"""Holiday, package and customize enquiry kinds (LEAD-01 local holiday path)."""

from alembic import op

revision = "0007"
down_revision = "0006"

KINDS = "('flight', 'stay', 'bus', 'holiday', 'package', 'customize')"


def upgrade() -> None:
    op.drop_constraint("enquiry_kind", "enquiries", type_="check")
    op.create_check_constraint("enquiry_kind", "enquiries", f"kind IN {KINDS}")


def downgrade() -> None:
    raise RuntimeError("Restore a reviewed backup to remove holiday enquiry kinds")
