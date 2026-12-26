"""CMS-01 and LEAD-02: staff package review and masked enquiry access."""

from collections.abc import Iterator
from datetime import UTC, datetime
from unittest.mock import AsyncMock, patch
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from app.admin.contracts import (
    AdminCityPage,
    AdminCountryPage,
    AdminPackagePage,
    EnquiryPage,
    EnquirySummary,
)
from app.admin.enquiries import mask_email, mask_name, mask_phone
from app.auth.contracts import Role
from app.auth.service import Actor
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


def actor(role: Role) -> Actor:
    return Actor(uuid4(), f"{role}@americco.local", role, True, uuid4(), "active")


def test_package_review_requires_staff(client: TestClient) -> None:
    assert client.get("/api/v1/admin/packages").status_code == 401
    assert client.get("/api/v1/admin/destinations").status_code == 401
    with patch("app.auth.deps.load_session", AsyncMock(return_value=actor("viewer"))):
        client.cookies.set("ah_staff", "session-token")
        assert client.get("/api/v1/admin/packages").status_code == 403
        assert client.get("/api/v1/admin/destinations").status_code == 403
        assert client.get("/api/v1/admin/destinations/indonesia/cities").status_code == 403
        assert client.get("/api/v1/admin/enquiries").status_code == 403
        assert client.get("/api/v1/admin/newsletter").status_code == 403
        assert client.get("/api/v1/admin/affiliations").status_code == 403


def test_editor_can_list_drafts(client: TestClient) -> None:
    page = AdminPackagePage(items=[], total=0)
    with (
        patch("app.auth.deps.load_session", AsyncMock(return_value=actor("editor"))),
        patch("app.api.v1.admin.packages.list_packages", AsyncMock(return_value=page)),
    ):
        client.cookies.set("ah_staff", "session-token")
        result = client.get("/api/v1/admin/packages?status=draft&category=israel")
    assert result.status_code == 200
    assert result.json() == {"items": [], "total": 0}


def test_package_writes_need_csrf(client: TestClient) -> None:
    with patch("app.auth.deps.load_session", AsyncMock(return_value=actor("editor"))):
        client.cookies.set("ah_staff", "session-token")
        client.cookies.set("ah_csrf", "csrf-token")
        denied = client.patch(
            "/api/v1/admin/packages/jerusalem-and-the-old-city",
            json={"title": "Jerusalem"},
        )
    assert denied.status_code == 401


def test_masked_contact_helpers() -> None:
    assert mask_name("Asha Test") == "A***"
    assert mask_email("asha@example.test") == "a***@example.test"
    assert mask_phone("+91 98765 43210") == "***3210"


def test_enquiry_queue_stays_masked(client: TestClient) -> None:
    item = EnquirySummary(
        id=str(uuid4()),
        kind="holiday",
        status="new",
        created_at=datetime.now(UTC),
        trip={"kind": "holiday", "destination": "israel"},
        name="A***",
        email="a***@example.test",
        phone=None,
        message="Message held until reveal",
        revealed=False,
    )
    page = EnquiryPage(items=[item], total=1)
    with (
        patch("app.auth.deps.load_session", AsyncMock(return_value=actor("editor"))),
        patch("app.api.v1.admin.enquiries.list_enquiries", AsyncMock(return_value=page)),
    ):
        client.cookies.set("ah_staff", "session-token")
        result = client.get("/api/v1/admin/enquiries")
    assert result.status_code == 200
    assert "Asha" not in result.text
    assert result.json()["items"][0]["revealed"] is False


def test_editor_cannot_reveal_enquiry(client: TestClient) -> None:
    with patch("app.auth.deps.load_session", AsyncMock(return_value=actor("editor"))):
        client.cookies.set("ah_staff", "session-token")
        client.cookies.set("ah_csrf", "csrf-token")
        result = client.post(
            f"/api/v1/admin/enquiries/{uuid4()}/reveal",
            json={},
            headers={"X-CSRF-Token": "csrf-token"},
        )
    assert result.status_code == 403


def test_guessed_admin_ids_stay_closed_without_a_session(client: TestClient) -> None:
    enquiry_id = uuid4()
    assert client.get("/api/v1/admin/packages/jerusalem-old-city-draft").status_code == 401
    assert client.get(f"/api/v1/admin/enquiries/{enquiry_id}").status_code == 401
    assert client.get("/api/v1/admin/newsletter").status_code == 401
    assert client.get("/api/v1/admin/affiliations").status_code == 401
    assert (
        client.post(
            f"/api/v1/admin/enquiries/{enquiry_id}/reveal",
            json={},
            headers={"X-CSRF-Token": "csrf-token"},
        ).status_code
        == 401
    )


def test_editor_can_list_destination_drafts(client: TestClient) -> None:
    page = AdminCountryPage(items=[], total=0)
    with (
        patch("app.auth.deps.load_session", AsyncMock(return_value=actor("editor"))),
        patch("app.api.v1.admin.destinations.list_countries", AsyncMock(return_value=page)),
    ):
        client.cookies.set("ah_staff", "session-token")
        result = client.get("/api/v1/admin/destinations?status=review&q=israel")
        blank = client.get("/api/v1/admin/destinations?status=&q=Israel")
    assert result.status_code == 200
    assert blank.status_code == 200
    assert result.json() == {"items": [], "total": 0}


def test_destination_writes_need_csrf(client: TestClient) -> None:
    with patch("app.auth.deps.load_session", AsyncMock(return_value=actor("editor"))):
        client.cookies.set("ah_staff", "session-token")
        client.cookies.set("ah_csrf", "csrf-token")
        denied = client.patch(
            "/api/v1/admin/destinations/israel",
            json={"summary": "A draft country summary."},
        )
    assert denied.status_code == 401


def test_sales_cannot_open_or_publish_destinations(client: TestClient) -> None:
    with patch("app.auth.deps.load_session", AsyncMock(return_value=actor("sales"))):
        client.cookies.set("ah_staff", "session-token")
        client.cookies.set("ah_csrf", "csrf-token")
        assert client.get("/api/v1/admin/destinations/israel").status_code == 403
        denied = client.post(
            "/api/v1/admin/destinations/israel/publish",
            json={},
            headers={"X-CSRF-Token": "csrf-token"},
        )
        city_denied = client.post(
            "/api/v1/admin/destinations/indonesia/cities/bali/publish",
            json={},
            headers={"X-CSRF-Token": "csrf-token"},
        )
    assert denied.status_code == 403
    assert city_denied.status_code == 403


def test_editor_can_list_city_drafts(client: TestClient) -> None:
    page = AdminCityPage(items=[], total=0)
    with (
        patch("app.auth.deps.load_session", AsyncMock(return_value=actor("editor"))),
        patch("app.api.v1.admin.destinations.list_cities", AsyncMock(return_value=page)),
    ):
        client.cookies.set("ah_staff", "session-token")
        result = client.get("/api/v1/admin/destinations/indonesia/cities")
    assert result.status_code == 200
    assert result.json() == {"items": [], "total": 0}


def test_city_writes_need_csrf(client: TestClient) -> None:
    with patch("app.auth.deps.load_session", AsyncMock(return_value=actor("editor"))):
        client.cookies.set("ah_staff", "session-token")
        client.cookies.set("ah_csrf", "csrf-token")
        denied = client.patch(
            "/api/v1/admin/destinations/indonesia/cities/bali",
            json={"summary": "A draft city summary."},
        )
    assert denied.status_code == 401


def test_sales_cannot_open_or_publish_packages(client: TestClient) -> None:
    with patch("app.auth.deps.load_session", AsyncMock(return_value=actor("sales"))):
        client.cookies.set("ah_staff", "session-token")
        client.cookies.set("ah_csrf", "csrf-token")
        assert client.get("/api/v1/admin/packages/jerusalem-old-city-draft").status_code == 403
        denied = client.post(
            "/api/v1/admin/packages/jerusalem-old-city-draft/publish",
            json={},
            headers={"X-CSRF-Token": "csrf-token"},
        )
    assert denied.status_code == 403


def test_viewer_cannot_read_an_enquiry_by_id(client: TestClient) -> None:
    with patch("app.auth.deps.load_session", AsyncMock(return_value=actor("viewer"))):
        client.cookies.set("ah_staff", "session-token")
        result = client.get(f"/api/v1/admin/enquiries/{uuid4()}")
    assert result.status_code == 403
