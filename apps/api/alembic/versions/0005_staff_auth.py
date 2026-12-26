"""Staff identity, MFA sessions and the privileged audit log (AUTH-01)."""

import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import JSONB

from alembic import op

revision = "0005"
down_revision = "0004"

ROLES = "('superadmin', 'admin', 'editor', 'sales', 'viewer')"
STATUSES = "('active', 'disabled')"
KINDS = "('pending', 'active')"
TABLES = ("staff_users", "staff_sessions", "audit_events")


def upgrade() -> None:
    op.create_table(
        "staff_users",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("email", sa.String(254), nullable=False, unique=True),
        sa.Column("password_hash", sa.String(255), nullable=False),
        sa.Column("role", sa.String(16), nullable=False),
        sa.Column("status", sa.String(16), nullable=False, server_default="active"),
        sa.Column("mfa_enrolled", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("totp_secret", sa.LargeBinary()),
        sa.Column("totp_wrapped", sa.LargeBinary()),
        sa.Column("totp_key_id", sa.String(32)),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()
        ),
        sa.Column("disabled_at", sa.DateTime(timezone=True)),
        sa.CheckConstraint("email = lower(email)", name="staff_email_lower"),
        sa.CheckConstraint(
            "email ~ '^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,}$'", name="staff_email"
        ),
        sa.CheckConstraint(f"role IN {ROLES}", name="staff_role"),
        sa.CheckConstraint(f"status IN {STATUSES}", name="staff_status"),
        sa.CheckConstraint(
            "mfa_enrolled = false OR (totp_secret IS NOT NULL AND totp_wrapped IS NOT NULL)",
            name="staff_mfa_secret",
        ),
    )
    op.create_table(
        "staff_sessions",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column(
            "staff_id",
            sa.Uuid(),
            sa.ForeignKey("staff_users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("token_hash", sa.String(64), nullable=False, unique=True),
        sa.Column("csrf_hash", sa.String(64), nullable=False),
        sa.Column("kind", sa.String(16), nullable=False),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()
        ),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("revoked_at", sa.DateTime(timezone=True)),
        sa.CheckConstraint(f"kind IN {KINDS}", name="staff_session_kind"),
        sa.CheckConstraint("expires_at > created_at", name="staff_session_expiry"),
    )
    op.create_index("staff_sessions_staff", "staff_sessions", ["staff_id", "expires_at"])
    op.create_table(
        "audit_events",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("actor_id", sa.Uuid(), sa.ForeignKey("staff_users.id", ondelete="SET NULL")),
        sa.Column("action", sa.String(64), nullable=False),
        sa.Column("subject", sa.String(80), nullable=False, server_default=""),
        sa.Column("meta", JSONB(), nullable=False, server_default=sa.text("'{}'::jsonb")),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()
        ),
    )
    op.create_index("audit_events_created", "audit_events", ["created_at"])
    for table in TABLES:
        op.execute(f"GRANT SELECT, INSERT, UPDATE ON {table} TO americco_staff")
        op.execute(f"REVOKE ALL ON {table} FROM americco_reader")
    op.execute("GRANT SELECT, INSERT ON staff_users TO americco_seed")
    op.execute("GRANT INSERT ON audit_events TO americco_seed")


def downgrade() -> None:
    raise RuntimeError("Restore a reviewed backup to remove staff authentication")
