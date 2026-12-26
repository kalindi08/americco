"""Staff login, MFA and session lifecycle. Fail closed and keep secrets out of logs."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from uuid import UUID, uuid4

from sqlalchemy import insert, select, update
from sqlalchemy.ext.asyncio import AsyncConnection, AsyncEngine

from app.auth.contracts import LoginResult, Role, SessionView
from app.auth.models import AuditEvent, StaffSession, StaffUser
from app.auth.passwords import hash_password, verify_password
from app.auth.tokens import digest, matches, new_token
from app.auth.totp import new_secret, otpauth, verify
from app.core.crypto import FieldCipher, Sealed

PENDING = timedelta(minutes=5)
ACTIVE = timedelta(hours=8)
DUMMY_HASH = hash_password("unused-staff-password")


@dataclass(frozen=True)
class Issued:
    token: str
    csrf: str
    kind: str
    expires: datetime


@dataclass(frozen=True)
class Actor:
    id: UUID
    email: str
    role: Role
    mfa_enrolled: bool
    session_id: UUID
    kind: str


def view(user: StaffUser) -> SessionView:
    return SessionView(
        email=user.email,
        role=user.role,
        mfa_enrolled=user.mfa_enrolled,
    )


def may_authenticate(user: StaffUser | None, password_ok: bool) -> bool:
    """Disabled, missing and wrong-password accounts all fail closed."""
    return user is not None and password_ok and user.status == "active"


def session_denied(
    session: StaffSession,
    user: StaffUser,
    now: datetime,
    *,
    kind: str | None = None,
    csrf_ok: bool = True,
) -> bool:
    return (
        session.revoked_at is not None
        or session.expires_at <= now
        or user.status != "active"
        or (kind is not None and session.kind != kind)
        or not csrf_ok
    )


async def audit(
    conn: AsyncConnection,
    action: str,
    *,
    actor_id: UUID | None = None,
    subject: str = "",
    meta: dict[str, object] | None = None,
) -> None:
    await conn.execute(
        insert(AuditEvent).values(
            id=uuid4(),
            actor_id=actor_id,
            action=action,
            subject=subject[:80],
            meta=meta or {},
        )
    )


async def _issue(conn: AsyncConnection, staff_id: UUID, kind: str, now: datetime) -> Issued:
    token, csrf = new_token(), new_token()
    expires = now + (ACTIVE if kind == "active" else PENDING)
    await conn.execute(
        insert(StaffSession).values(
            id=uuid4(),
            staff_id=staff_id,
            token_hash=digest(token),
            csrf_hash=digest(csrf),
            kind=kind,
            created_at=now,
            expires_at=expires,
        )
    )
    return Issued(token, csrf, kind, expires)


def _from_mapping(
    model: type[StaffUser] | type[StaffSession], mapping: object, *, later: bool = False
) -> StaffUser | StaffSession:
    values: dict[str, object] = {}
    for column in model.__table__.columns:
        key = column.key
        suffixed = f"{key}_1"
        if later and suffixed in mapping:  # type: ignore[operator]
            values[key] = mapping[suffixed]  # type: ignore[index]
        elif key in mapping:  # type: ignore[operator]
            values[key] = mapping[key]  # type: ignore[index]
        else:
            values[key] = mapping[suffixed]  # type: ignore[index]
    return model(**values)


def _user_from_row(row: object) -> StaffUser:
    if isinstance(row, StaffUser):
        return row
    mapping = row._mapping  # type: ignore[attr-defined]
    user = _from_mapping(StaffUser, mapping)
    assert isinstance(user, StaffUser)
    return user


async def _user_by_email(conn: AsyncConnection, email: str) -> StaffUser | None:
    row = (await conn.execute(select(StaffUser).where(StaffUser.email == email.lower()))).first()
    return None if row is None else _user_from_row(row)


def _open_secret(cipher: FieldCipher, user: StaffUser) -> str:
    if not user.totp_secret or not user.totp_wrapped or not user.totp_key_id:
        raise ValueError("MFA secret missing")
    return cipher.open(
        Sealed(user.totp_secret, user.totp_wrapped, user.totp_key_id), user.id.bytes
    ).decode("ascii")


async def login(
    engine: AsyncEngine, email: str, password: str, now: datetime
) -> tuple[LoginResult, Issued | None]:
    async with engine.begin() as conn:
        user = await _user_by_email(conn, email)
        stored = user.password_hash if user else DUMMY_HASH
        ok = verify_password(stored, password)
        if not may_authenticate(user, ok):
            await audit(conn, "login_failed", subject="staff")
            return LoginResult(status="mfa"), None
        assert user is not None
        await conn.execute(
            update(StaffSession)
            .where(StaffSession.staff_id == user.id, StaffSession.revoked_at.is_(None))
            .values(revoked_at=now)
        )
        issued = await _issue(conn, user.id, "pending", now)
        await audit(conn, "login_password", actor_id=user.id, subject=user.role)
        status = "mfa" if user.mfa_enrolled else "enroll"
        return LoginResult(status=status), issued


async def load_session(
    engine: AsyncEngine, token: str, *, kind: str | None = None, csrf: str | None = None
) -> Actor | None:
    now = datetime.now(UTC)
    async with engine.connect() as conn:
        row = (
            await conn.execute(
                select(StaffSession, StaffUser)
                .join(StaffUser, StaffSession.staff_id == StaffUser.id)
                .where(StaffSession.token_hash == digest(token))
            )
        ).first()
        if row is None:
            return None
        # Core connections flatten joined entities into one Row, so hydrate by column.
        mapping = row._mapping
        session = _from_mapping(StaffSession, mapping)
        user = _from_mapping(StaffUser, mapping, later=True)
        assert isinstance(session, StaffSession) and isinstance(user, StaffUser)
        csrf_ok = csrf is None or matches(csrf, session.csrf_hash)
        if session_denied(session, user, now, kind=kind, csrf_ok=csrf_ok):
            return None
        return Actor(
            user.id,
            user.email,
            user.role,  # type: ignore[arg-type]
            user.mfa_enrolled,
            session.id,
            session.kind,
        )


async def enroll(
    engine: AsyncEngine, cipher: FieldCipher, actor: Actor, now: datetime
) -> LoginResult:
    secret = new_secret()
    sealed = cipher.seal(secret.encode("ascii"), actor.id.bytes)
    async with engine.begin() as conn:
        await conn.execute(
            update(StaffUser)
            .where(StaffUser.id == actor.id, StaffUser.mfa_enrolled.is_(False))
            .values(
                totp_secret=sealed.ciphertext,
                totp_wrapped=sealed.wrapped_key,
                totp_key_id=sealed.key_id,
            )
        )
        await audit(conn, "mfa_enroll_started", actor_id=actor.id, subject=actor.role)
    return LoginResult(status="enroll", secret=secret, otpauth=otpauth(actor.email, secret))


async def confirm_mfa(
    engine: AsyncEngine, cipher: FieldCipher, actor: Actor, code: str, now: datetime
) -> tuple[LoginResult, Issued | None]:
    async with engine.begin() as conn:
        found = (await conn.execute(select(StaffUser).where(StaffUser.id == actor.id))).first()
        if found is None:
            raise ValueError("Staff account missing")
        user = _user_from_row(found)
        try:
            secret = _open_secret(cipher, user)
        except ValueError:
            await audit(conn, "mfa_failed", actor_id=actor.id, subject=actor.role)
            return LoginResult(status="mfa"), None
        if user.status != "active" or not verify(secret, code):
            await audit(conn, "mfa_failed", actor_id=actor.id, subject=actor.role)
            return LoginResult(status="mfa"), None
        if not user.mfa_enrolled:
            await conn.execute(
                update(StaffUser).where(StaffUser.id == user.id).values(mfa_enrolled=True)
            )
            user.mfa_enrolled = True
        await conn.execute(
            update(StaffSession).where(StaffSession.id == actor.session_id).values(revoked_at=now)
        )
        issued = await _issue(conn, user.id, "active", now)
        await audit(conn, "mfa_ok", actor_id=user.id, subject=user.role)
        return LoginResult(status="ready", session=view(user)), issued


async def logout(engine: AsyncEngine, actor: Actor, now: datetime) -> None:
    async with engine.begin() as conn:
        await conn.execute(
            update(StaffSession).where(StaffSession.id == actor.session_id).values(revoked_at=now)
        )
        await audit(conn, "logout", actor_id=actor.id, subject=actor.role)


async def ensure_local_staff(engine: AsyncEngine, email: str, password: str) -> None:
    async with engine.begin() as conn:
        existing = await _user_by_email(conn, email)
        if existing:
            return
        staff_id = uuid4()
        await conn.execute(
            insert(StaffUser).values(
                id=staff_id,
                email=email.lower(),
                password_hash=hash_password(password),
                role="superadmin",
                status="active",
                mfa_enrolled=False,
            )
        )
        await audit(conn, "staff_bootstrapped", actor_id=staff_id, subject="superadmin")
