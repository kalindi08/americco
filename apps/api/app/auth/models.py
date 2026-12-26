"""Staff accounts, sessions and the privileged audit log (AUTH-01)."""

from datetime import datetime
from uuid import UUID

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    LargeBinary,
    String,
    false,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base

ROLES = ("superadmin", "admin", "editor", "sales", "viewer")
STATUSES = ("active", "disabled")
SESSION_KINDS = ("pending", "active")


class StaffUser(Base):
    __tablename__ = "staff_users"
    __table_args__ = (
        CheckConstraint("email = lower(email)", name="staff_email_lower"),
        CheckConstraint("email ~ '^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,}$'", name="staff_email"),
        CheckConstraint(f"role IN {ROLES}", name="staff_role"),
        CheckConstraint(f"status IN {STATUSES}", name="staff_status"),
        CheckConstraint(
            "mfa_enrolled = false OR (totp_secret IS NOT NULL AND totp_wrapped IS NOT NULL)",
            name="staff_mfa_secret",
        ),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(254), unique=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    role: Mapped[str] = mapped_column(String(16))
    status: Mapped[str] = mapped_column(String(16), server_default="active")
    mfa_enrolled: Mapped[bool] = mapped_column(Boolean, server_default=false())
    totp_secret: Mapped[bytes | None] = mapped_column(LargeBinary)
    totp_wrapped: Mapped[bytes | None] = mapped_column(LargeBinary)
    totp_key_id: Mapped[str | None] = mapped_column(String(32))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    disabled_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class StaffSession(Base):
    __tablename__ = "staff_sessions"
    __table_args__ = (
        CheckConstraint(f"kind IN {SESSION_KINDS}", name="staff_session_kind"),
        CheckConstraint("expires_at > created_at", name="staff_session_expiry"),
        Index("staff_sessions_staff", "staff_id", "expires_at"),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True)
    staff_id: Mapped[UUID] = mapped_column(ForeignKey("staff_users.id", ondelete="CASCADE"))
    token_hash: Mapped[str] = mapped_column(String(64), unique=True)
    csrf_hash: Mapped[str] = mapped_column(String(64))
    kind: Mapped[str] = mapped_column(String(16))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class AuditEvent(Base):
    """Redacted privileged events. Never store passwords, TOTP codes or contact fields."""

    __tablename__ = "audit_events"
    __table_args__ = (Index("audit_events_created", "created_at"),)

    id: Mapped[UUID] = mapped_column(primary_key=True)
    actor_id: Mapped[UUID | None] = mapped_column(ForeignKey("staff_users.id", ondelete="SET NULL"))
    action: Mapped[str] = mapped_column(String(64))
    subject: Mapped[str] = mapped_column(String(80), server_default=text("''"))
    meta: Mapped[dict[str, object]] = mapped_column(JSONB, server_default=text("'{}'::jsonb"))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
