"""Start with a service registry. All services are disabled by default."""

import sqlalchemy as sa

from alembic import op

revision = "0001"
down_revision = None


def upgrade() -> None:
    op.create_table(
        "services",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("slug", sa.String(64), nullable=False, unique=True),
        sa.Column("enabled", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.CheckConstraint("slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'", name="service_slug"),
    )
    op.execute("GRANT SELECT ON services TO americco_reader")
    op.execute("GRANT INSERT (id, slug) ON services TO americco_seed")


def downgrade() -> None:
    raise RuntimeError("Restore a reviewed backup to remove the initial registry")
