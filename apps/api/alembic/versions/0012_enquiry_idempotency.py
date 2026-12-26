"""Add an optional enquiry idempotency key for duplicate-submission protection."""

import sqlalchemy as sa

from alembic import op

revision = "0012"
down_revision = "0011"


def upgrade() -> None:
    op.add_column("enquiries", sa.Column("idempotency_key", sa.Uuid(), nullable=True))
    op.create_unique_constraint("enquiries_idempotency", "enquiries", ["idempotency_key"])


def downgrade() -> None:
    raise RuntimeError("Restore a reviewed backup to remove enquiry idempotency keys")
