"""Newsletter subscribers with sealed email addresses."""

import sqlalchemy as sa

from alembic import op

revision = "0014"
down_revision = "0013"

STATUSES = "('active', 'unsubscribed')"


def upgrade() -> None:
    op.create_table(
        "newsletter_subscribers",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("email_hash", sa.LargeBinary(), nullable=False),
        sa.Column("email", sa.LargeBinary(), nullable=False),
        sa.Column("wrapped_key", sa.LargeBinary(), nullable=False),
        sa.Column("key_id", sa.String(32), nullable=False),
        sa.Column("consent_version", sa.String(32), nullable=False),
        sa.Column("consent_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("status", sa.String(16), nullable=False, server_default="active"),
        sa.Column("unsubscribe_token_hash", sa.LargeBinary(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("unsubscribed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("retention_until", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint(f"status IN {STATUSES}", name="newsletter_status"),
        sa.CheckConstraint("retention_until > created_at", name="newsletter_retention"),
        sa.UniqueConstraint("email_hash", name="newsletter_email_hash"),
        sa.UniqueConstraint("unsubscribe_token_hash", name="newsletter_token_hash"),
    )
    op.create_index("newsletter_retention", "newsletter_subscribers", ["retention_until"])
    op.execute(
        "GRANT INSERT, SELECT (id, email_hash, status, unsubscribe_token_hash) "
        "ON newsletter_subscribers TO americco_intake"
    )
    op.execute(
        "GRANT UPDATE (status, consent_at, consent_version, unsubscribe_token_hash, "
        "unsubscribed_at, retention_until) ON newsletter_subscribers TO americco_intake"
    )
    op.execute("GRANT SELECT ON newsletter_subscribers TO americco_staff")
    op.execute("GRANT SELECT (retention_until) ON newsletter_subscribers TO americco_seed")
    op.execute("GRANT DELETE ON newsletter_subscribers TO americco_seed")


def downgrade() -> None:
    raise RuntimeError("Restore a reviewed backup to remove newsletter subscribers")
