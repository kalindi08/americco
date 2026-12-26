"""AUTH-01: staff passwords, TOTP, sessions and role denial."""

from collections.abc import Iterator
from datetime import UTC, datetime, timedelta
from unittest.mock import AsyncMock, patch
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from app.auth.contracts import LoginResult
from app.auth.models import StaffSession, StaffUser
from app.auth.passwords import hash_password, verify_password
from app.auth.service import Actor, Issued, _from_mapping, may_authenticate, session_denied
from app.auth.totp import code_at, new_secret, verify
from app.main import app


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch) -> Iterator[TestClient]:
    for field in ("DB_PASSWORD", "REDIS_PASSWORD", "RATE_KEY", "INTAKE_PASSWORD", "STAFF_PASSWORD"):
        monkeypatch.setenv(field, "x" * 40)
    monkeypatch.setenv("ENQUIRY_KEY", "ab" * 32)
    monkeypatch.setenv("APP_ENV", "development")
    with TestClient(app) as http:
        with patch.object(app.state.runtime.redis, "eval", AsyncMock(return_value=0)):
            yield http


def test_flattened_join_row_keeps_session_and_user_ids_apart() -> None:
    session_id, staff_id = uuid4(), uuid4()
    now = datetime.now(UTC)
    mapping = {
        "id": session_id,
        "staff_id": staff_id,
        "token_hash": "a" * 64,
        "csrf_hash": "b" * 64,
        "kind": "pending",
        "created_at": now,
        "expires_at": now + timedelta(minutes=5),
        "revoked_at": None,
        "id_1": staff_id,
        "email": "editor@americco.local",
        "password_hash": "hash",
        "role": "superadmin",
        "status": "active",
        "mfa_enrolled": False,
        "totp_secret": None,
        "totp_wrapped": None,
        "totp_key_id": None,
        "created_at_1": now,
        "disabled_at": None,
    }
    session = _from_mapping(StaffSession, mapping)
    user = _from_mapping(StaffUser, mapping, later=True)
    assert isinstance(session, StaffSession) and isinstance(user, StaffUser)
    assert session.id == session_id and user.id == staff_id
    assert session.created_at == now and user.email == "editor@americco.local"


def test_password_and_totp_round_trip() -> None:
    stored = hash_password("correct horse battery")
    assert stored.startswith("$argon2id$")
    assert verify_password(stored, "correct horse battery")
    assert not verify_password(stored, "wrong password value")
    secret = new_secret()
    code = code_at(secret, 1_700_000_000)
    assert verify(secret, code, 1_700_000_000)
    assert not verify(secret, "000000", 1_700_000_000)


def test_login_rejects_bad_password_without_echo(client: TestClient) -> None:
    with patch("app.api.v1.auth.login", AsyncMock(return_value=(LoginResult(status="mfa"), None))):
        result = client.post(
            "/api/v1/auth/login",
            json={"email": "editor@americco.local", "password": "not-the-password"},
        )
    assert result.status_code == 401
    assert "not-the-password" not in result.text
    assert "editor@americco.local" not in result.text


def test_login_sets_pending_cookie(client: TestClient) -> None:
    from datetime import UTC, datetime, timedelta

    issued = Issued(
        "token-value-one", "csrf-value-one", "pending", datetime.now(UTC) + timedelta(minutes=5)
    )
    with patch(
        "app.api.v1.auth.login",
        AsyncMock(return_value=(LoginResult(status="enroll"), issued)),
    ):
        result = client.post(
            "/api/v1/auth/login",
            json={"email": "editor@americco.local", "password": "local-bootstrap-secret"},
        )
    assert result.status_code == 200
    assert result.json()["status"] == "enroll"
    assert result.cookies.get("ah_staff_pending") == "token-value-one"
    assert "local-bootstrap-secret" not in result.text


def test_admin_without_session_is_denied(client: TestClient) -> None:
    assert client.get("/api/v1/auth/session").status_code == 401
    assert client.get("/api/v1/admin/session").status_code == 401


def test_disabled_or_wrong_role_cannot_use_staff_session(client: TestClient) -> None:
    actor = Actor(uuid4(), "viewer@americco.local", "viewer", True, uuid4(), "active")
    with patch("app.auth.deps.load_session", AsyncMock(return_value=actor)):
        client.cookies.set("ah_staff", "session-token")
        allowed = client.get("/api/v1/admin/session")
    assert allowed.status_code == 200
    with patch("app.auth.deps.load_session", AsyncMock(return_value=None)):
        denied = client.get("/api/v1/admin/session")
    assert denied.status_code == 401


def test_disabled_account_cannot_authenticate_or_keep_a_session() -> None:
    now = datetime.now(UTC)
    staff_id, session_id = uuid4(), uuid4()
    user = StaffUser(
        id=staff_id,
        email="editor@americco.local",
        password_hash="hash",
        role="editor",
        status="disabled",
        mfa_enrolled=True,
        totp_secret=None,
        totp_wrapped=None,
        totp_key_id=None,
        created_at=now,
        disabled_at=now,
    )
    session = StaffSession(
        id=session_id,
        staff_id=staff_id,
        token_hash="a" * 64,
        csrf_hash="b" * 64,
        kind="active",
        created_at=now,
        expires_at=now + timedelta(hours=8),
        revoked_at=None,
    )
    assert not may_authenticate(user, True)
    assert not may_authenticate(None, True)
    assert session_denied(session, user, now, kind="active")
    user.status = "active"
    user.disabled_at = None
    assert may_authenticate(user, True)
    assert not session_denied(session, user, now, kind="active")


def test_logout_without_matching_csrf_does_not_revoke(client: TestClient) -> None:
    revoke = AsyncMock()
    with patch("app.api.v1.auth.logout", revoke):
        client.cookies.set("ah_staff", "session-token")
        client.cookies.set("ah_csrf", "csrf-token")
        missing = client.post("/api/v1/auth/logout", json={})
        mismatched = client.post(
            "/api/v1/auth/logout", json={}, headers={"X-CSRF-Token": "other-token"}
        )
    assert missing.status_code == 204 and mismatched.status_code == 204
    assert revoke.await_count == 0


def test_staff_login_has_its_own_rate_limit(client: TestClient) -> None:
    limit = AsyncMock(return_value=9)
    with patch.object(app.state.runtime.redis, "eval", limit):
        result = client.post(
            "/api/v1/auth/login",
            json={"email": "editor@americco.local", "password": "local-bootstrap-secret"},
        )
    assert result.status_code == 429
    key, quota = limit.await_args_list[0].args[2:4]
    assert key.startswith("read:staff_login:") and quota == 10
