"""LEAD-01, FR-10, FR-15: planner enquiries, sealed contact fields and abuse checks."""

import asyncio
import json
from collections.abc import AsyncIterator, Iterator
from contextlib import asynccontextmanager
from datetime import UTC, datetime, timedelta
from typing import Any
from unittest.mock import AsyncMock, patch

import pytest
from cryptography.exceptions import InvalidTag
from fastapi.testclient import TestClient
from pydantic import ValidationError
from sqlalchemy.exc import IntegrityError, OperationalError

from app.core.crypto import FieldCipher, Sealed
from app.enquiries import service
from app.enquiries.contracts import EnquiryRequest
from app.main import app

KEY = bytes(range(32))


def soon(days: int) -> str:
    return (datetime.now(UTC).date() + timedelta(days=days)).isoformat()


def flight() -> dict[str, Any]:
    return {
        "kind": "flight",
        "journey": "round_trip",
        "legs": [{"origin": "DEL", "destination": "DPS", "departure_date": soon(21)}],
        "return_date": soon(27),
        "passengers": {"adults": 2, "children": 1, "infants": 0},
        "cabin": "economy",
    }


def stay() -> dict[str, Any]:
    return {
        "kind": "stay",
        "city": "manali",
        "check_in": soon(21),
        "check_out": soon(24),
        "rooms": 1,
        "adults": 2,
        "children": 0,
    }


def ride() -> dict[str, Any]:
    return {
        "kind": "bus",
        "origin": "jaipur",
        "destination": "udaipur",
        "travel_date": soon(7),
        "seats": 2,
    }


def holiday() -> dict[str, Any]:
    return {
        "kind": "holiday",
        "destination": "israel",
        "package": None,
        "party": {"adults": 2, "children": 0, "infants": 0},
    }


def callback() -> dict[str, Any]:
    return {
        "kind": "callback",
        "preferred_date": soon(3),
        "preferred_window": "afternoon",
    }


def body(trip: dict[str, Any] | None = None, **change: Any) -> dict[str, Any]:
    payload: dict[str, Any] = {
        "trip": trip or flight(),
        "name": "Asha Test",
        "email": "asha@example.test",
        "phone": None,
        "contact_by": "email",
        "message": "Window seats\nplease",
        "consent": True,
        "website": "",
        "elapsed_ms": 9000,
    }
    payload.update(change)
    return payload


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch) -> Iterator[TestClient]:
    for field in ("DB_PASSWORD", "REDIS_PASSWORD", "RATE_KEY", "INTAKE_PASSWORD", "STAFF_PASSWORD"):
        monkeypatch.setenv(field, "x" * 40)
    monkeypatch.setenv("ENQUIRY_KEY", "ab" * 32)
    monkeypatch.setenv("APP_ENV", "development")
    monkeypatch.setenv("ENQUIRIES", "enabled")
    with TestClient(app) as http:
        with patch.object(app.state.runtime.redis, "eval", AsyncMock(return_value=0)):
            yield http


def test_cipher_round_trip_and_tamper() -> None:
    cipher = FieldCipher(KEY, "local-v1")
    first = cipher.seal(b"Asha", b"record-1")
    second = cipher.seal(b"Asha", b"record-1")
    assert b"Asha" not in first.ciphertext + first.wrapped_key
    assert first.ciphertext != second.ciphertext and first.wrapped_key != second.wrapped_key
    assert cipher.open(first, b"record-1") == b"Asha"
    flipped = bytes([first.ciphertext[-1] ^ 1])
    for broken, context in (
        (Sealed(first.ciphertext[:-1] + flipped, first.wrapped_key, "local-v1"), b"record-1"),
        (Sealed(first.ciphertext, second.wrapped_key, "local-v1"), b"record-1"),
        (first, b"record-2"),
    ):
        with pytest.raises(InvalidTag):
            cipher.open(broken, context)
    with pytest.raises(InvalidTag):
        FieldCipher(bytes(32), "local-v1").open(first, b"record-1")
    with pytest.raises(ValueError, match="Unknown key version"):
        FieldCipher(KEY, "local-v2").open(first, b"record-1")
    with pytest.raises(ValueError, match="256-bit"):
        FieldCipher(KEY[:16], "local-v1")


@pytest.mark.parametrize("trip", [flight(), stay(), ride(), holiday(), callback()])
def test_valid_trips(trip: dict[str, Any]) -> None:
    payload = (
        body(trip)
        if trip["kind"] != "callback"
        else body(trip, email=None, phone="+91 98765 43210", contact_by="phone")
    )
    enquiry = EnquiryRequest.model_validate(payload)
    assert enquiry.trip.kind == trip["kind"]


def multi() -> dict[str, Any]:
    trip = flight() | {"journey": "multi_city", "return_date": None}
    trip["legs"] = [
        {"origin": "DEL", "destination": "DPS", "departure_date": soon(21)},
        {"origin": "DPS", "destination": "SIN", "departure_date": soon(25)},
    ]
    return trip


def test_multi_city() -> None:
    assert len(EnquiryRequest.model_validate(body(multi())).trip.legs) == 2  # type: ignore[union-attr]


@pytest.mark.parametrize(
    "payload",
    [
        body(email=None),
        body(contact_by="phone"),
        body(consent=False),
        body(email="not-an-email"),
        body(phone="call me"),
        body(name=" "),
        body(name="A\u0000B"),
        body(message="x" * 1001),
        body(message="bell\u0007"),
        body(website="x" * 201),
        body(elapsed_ms=-1),
        body(elapsed_ms="9000"),
        body(extra="field"),
        body(trip=flight() | {"kind": "train"}),
        body(trip=flight() | {"return_date": None}),
        body(trip=flight() | {"journey": "one_way"}),
        body(trip=multi() | {"legs": multi()["legs"][::-1]}),
        body(
            trip=flight()
            | {"legs": [{"origin": "DEL", "destination": "DEL", "departure_date": soon(3)}]}
        ),
        body(trip=flight() | {"passengers": {"adults": 1, "children": 0, "infants": 2}}),
        body(trip=flight() | {"cabin": "Economy"}),
        body(trip=stay() | {"check_out": soon(52)}),
        body(trip=stay() | {"check_out": soon(21)}),
        body(trip=stay() | {"rooms": 3, "adults": 2}),
        body(trip=stay() | {"city": "Manali"}),
        body(trip=ride() | {"destination": "jaipur"}),
        body(trip=ride() | {"travel_date": soon(-3)}),
        body(trip=ride() | {"travel_date": soon(400)}),
        body(trip=ride() | {"travel_date": 1767225600}),
        body(trip=ride() | {"seats": 7}),
        body(trip=holiday() | {"destination": None}),
        body(trip=holiday() | {"kind": "package", "package": None}),
        body(trip=holiday() | {"flexible_dates": True, "travel_start": soon(10)}),
        body(trip=holiday() | {"travel_start": soon(12), "travel_end": soon(10)}),
        body(trip=holiday() | {"holiday_type": "safari"}),
        body(trip=callback()),
        body(
            trip=callback() | {"preferred_window": "night"},
            email=None,
            phone="+91 98765 43210",
            contact_by="phone",
        ),
        body(idempotency_key="not-a-uuid"),
        body(
            trip={
                "kind": "holiday",
                "destination": "Israel",
                "party": {"adults": 2, "children": 0, "infants": 0},
            }
        ),
    ],
)
def test_rejects_invalid(payload: dict[str, Any]) -> None:
    with pytest.raises(ValidationError) as err:
        EnquiryRequest.model_validate(payload)
    assert "asha@example.test" not in str(err.value)


class FakeEngine:
    def __init__(self) -> None:
        self.statements: list[Any] = []

    @asynccontextmanager
    async def begin(self) -> AsyncIterator[FakeEngine]:
        yield self

    async def execute(self, statement: Any) -> None:
        self.statements.append(statement)


def test_store_seals_contact() -> None:
    engine = FakeEngine()
    cipher = FieldCipher(KEY, "local-v1")
    now = datetime(2027, 1, 1, tzinfo=UTC)
    enquiry = EnquiryRequest.model_validate(body())
    reference = asyncio.run(service.store(engine, cipher, enquiry, now))  # type: ignore[arg-type]
    values = engine.statements[0].compile().params
    assert str(reference) == str(values["id"])
    assert values["idempotency_key"] is None
    assert b"Asha" not in values["contact"] and b"example" not in values["contact"]
    assert values["kind"] == "flight" and values["trip"]["legs"][0]["origin"] == "DEL"
    assert "Asha" not in json.dumps(values["trip"])
    assert values["retention_until"] - values["created_at"] == timedelta(days=180)
    assert values["consent_version"] == service.CONSENT_VERSION
    sealed = Sealed(values["contact"], values["wrapped_key"], values["key_id"])
    contact = json.loads(cipher.open(sealed, values["id"].bytes))
    assert contact == {
        "contact_by": "email",
        "email": "asha@example.test",
        "message": "Window seats\nplease",
        "name": "Asha Test",
        "phone": None,
    }


def test_duplicate_idempotency_returns_the_same_reference() -> None:
    class DuplicateEngine(FakeEngine):
        async def execute(self, statement: Any) -> None:
            raise IntegrityError("duplicate", {}, Exception())

    key = "22222222-2222-4222-8222-222222222222"
    enquiry = EnquiryRequest.model_validate(body(idempotency_key=key))
    reference = asyncio.run(
        service.store(DuplicateEngine(), FieldCipher(KEY, "local-v1"), enquiry, datetime.now(UTC))  # type: ignore[arg-type]
    )
    assert str(reference) == key


def test_post_callback_enquiry(client: TestClient) -> None:
    store = AsyncMock(return_value="11111111-1111-4111-8111-111111111111")
    payload = body(
        callback(),
        email=None,
        phone="+91 98765 43210",
        contact_by="phone",
        message="Please call after lunch",
    )
    with patch("app.api.v1.enquiries.store", store):
        result = client.post("/api/v1/enquiries", json=payload)
    assert result.status_code == 202
    assert result.json()["reference"] == "11111111-1111-4111-8111-111111111111"
    assert store.await_count == 1
    assert store.await_args is not None
    stored = store.await_args.args[2]
    assert stored.trip.kind == "callback"
    assert stored.trip.preferred_window == "afternoon"
    assert "98765" not in result.text


def test_post_holiday_enquiry(client: TestClient) -> None:
    store = AsyncMock(return_value="11111111-1111-4111-8111-111111111111")
    with patch("app.api.v1.enquiries.store", store):
        result = client.post("/api/v1/enquiries", json=body(holiday()))
    assert result.status_code == 202
    assert result.json()["reference"] == "11111111-1111-4111-8111-111111111111"
    assert store.await_count == 1
    assert "Asha" not in result.text


def test_post_package_enquiry(client: TestClient) -> None:
    store = AsyncMock(return_value="11111111-1111-4111-8111-111111111111")
    trip = holiday() | {
        "kind": "package",
        "destination": "indonesia",
        "package": "temples-and-terraces-of-bali",
        "departure_city": "Delhi",
        "flexible_dates": True,
        "holiday_type": "beach",
        "hotel_preference": "No preference yet",
        "budget": "not_specified",
    }
    with patch("app.api.v1.enquiries.store", store):
        result = client.post("/api/v1/enquiries", json=body(trip))
    assert result.status_code == 202
    assert store.await_count == 1
    assert store.await_args is not None
    stored = store.await_args.args[2]
    assert stored.trip.kind == "package"
    assert stored.trip.package == "temples-and-terraces-of-bali"
    assert stored.trip.departure_city == "Delhi"
    assert stored.trip.flexible_dates is True


def test_post_enquiry(client: TestClient) -> None:
    store = AsyncMock(return_value="11111111-1111-4111-8111-111111111111")
    with (
        patch("app.api.v1.enquiries.store", store),
        patch("app.core.http.log.info") as log,
    ):
        result = client.post("/api/v1/enquiries", json=body(stay()))
    assert result.status_code == 202
    assert result.json() == {
        "status": "received",
        "reference": "11111111-1111-4111-8111-111111111111",
    }
    assert result.headers["cache-control"] == "no-store"
    assert store.await_count == 1
    assert "Asha" not in result.text and "Asha" not in str(log.call_args_list)
    limit = app.state.runtime.redis.eval
    key, quota, _, span = limit.await_args.args[2:]
    assert key.startswith("read:enquiry:") and quota == 20 and span == 900_000


def test_switched_off(client: TestClient) -> None:
    store = AsyncMock()
    with (
        patch.object(app.state.runtime.settings, "enquiries", "disabled"),
        patch("app.api.v1.enquiries.store", store),
    ):
        result = client.post("/api/v1/enquiries", json=body(stay()))
    assert result.status_code == 404
    store.assert_not_awaited()


@pytest.mark.parametrize("change", [{"website": "https://spam.example"}, {"elapsed_ms": 1200}])
def test_automated_not_stored(client: TestClient, change: dict[str, Any]) -> None:
    store = AsyncMock()
    with patch("app.api.v1.enquiries.store", store):
        result = client.post("/api/v1/enquiries", json=body(**change))
    assert result.status_code == 202 and result.json() == {"status": "received"}
    store.assert_not_awaited()


def test_failures_hide_input(client: TestClient) -> None:
    failing = AsyncMock(side_effect=OperationalError("asha@example.test", {}, Exception()))
    with patch("app.api.v1.enquiries.store", failing):
        result = client.post("/api/v1/enquiries", json=body())
    assert result.status_code == 503 and "asha" not in result.text
    invalid = client.post("/api/v1/enquiries", json=body(email="asha@bad"))
    assert invalid.status_code == 422 and "asha" not in invalid.text
    query = client.post("/api/v1/enquiries?email=asha@example.test", json=body())
    assert query.status_code == 422


def test_body_policy(client: TestClient) -> None:
    large = json.dumps(body(message="x" * 1000, website="y" * 200)) + " " * 3000
    assert (
        client.post(
            "/api/v1/enquiries", content=large, headers={"Content-Type": "application/json"}
        ).status_code
        == 413
    )
    form = client.post(
        "/api/v1/enquiries", content=b"name=Asha", headers={"Content-Type": "text/plain"}
    )
    assert form.status_code == 415
    assert client.get("/api/v1/enquiries").status_code == 405


def test_rate_limited(client: TestClient) -> None:
    store = AsyncMock()
    with (
        patch.object(app.state.runtime.redis, "eval", AsyncMock(return_value=120)),
        patch("app.api.v1.enquiries.store", store),
    ):
        result = client.post("/api/v1/enquiries", json=body())
    assert result.status_code == 429 and result.headers["retry-after"] == "120"
    store.assert_not_awaited()
