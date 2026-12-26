"""WEB-05 / FR-05, FR-06, FR-15: local discovery only."""

import asyncio
from collections.abc import Iterator
from dataclasses import replace
from datetime import UTC, datetime, timedelta
from unittest.mock import AsyncMock, patch
from uuid import UUID

import pytest
from fastapi.testclient import TestClient
from redis.exceptions import ConnectionError as RedisDown

from app.flights.contracts import FlightSearch
from app.flights.provider import DevelopmentFlights
from app.flights.service import normalize
from app.main import app

CAPABILITIES = "/api/v1/flights/capabilities"
AIRPORTS = "/api/v1/airports/search"
PREVIEW = "/api/v1/flights/preview"


def day(delta: int) -> str:
    return (datetime.now(UTC).date() + timedelta(days=delta)).isoformat()


def trip(**overrides: object) -> dict[str, object]:
    return {
        "journey": "round_trip",
        "origin": "NAG",
        "destination": "SGN",
        "departure_date": day(10),
        "return_date": day(16),
        "passengers": {"adults": 1, "children": 1, "infants": 1},
        "cabin": "economy",
        "direct_only": False,
        **overrides,
    }


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch) -> Iterator[TestClient]:
    for field in ("DB_PASSWORD", "REDIS_PASSWORD", "RATE_KEY", "INTAKE_PASSWORD", "STAFF_PASSWORD"):
        monkeypatch.setenv(field, "x" * 40)
    monkeypatch.setenv("ENQUIRY_KEY", "ab" * 32)
    monkeypatch.setenv("APP_ENV", "development")
    monkeypatch.setenv("FASTMYTRIP_MODE", "development_mock")
    with TestClient(app) as http:
        with patch.object(app.state.runtime.redis, "eval", AsyncMock(return_value=0)):
            yield http


def test_capabilities_and_disabled_mode(client: TestClient) -> None:
    caps = client.get(CAPABILITIES).json()
    assert caps["journeys"] == ["one_way", "round_trip"]
    assert caps["cabins"] == ["economy", "premium_economy", "business", "first"]
    assert caps["earliest_date"] == day(0) and caps["latest_date"] == day(365)
    assert caps["direct_only"] and caps["max_travellers"] == 9
    assert not any(
        caps[k] for k in ("nearby_airports", "live_inventory", "revalidation", "handoff")
    )
    with (
        patch.object(app.state.runtime.settings, "fastmytrip_mode", "disabled"),
        patch.object(DevelopmentFlights, "preview") as provider,
    ):
        disabled = client.get(CAPABILITIES).json()
        assert disabled["source"] == "disabled"
        assert not disabled["journeys"] and not disabled["cabins"]
        assert client.get(AIRPORTS).status_code == 403
        response = client.post(PREVIEW, json=trip())
        assert response.status_code == 403
        assert response.json()["code"] == "unsupported_capability"
        provider.assert_not_called()


def test_airport_lookup(client: TestClient) -> None:
    for query, codes in (
        ("nag", ["NAG", "SXR"]),
        ("Ambedkar", ["NAG"]),
        ("ho chi", ["SGN"]),
        ("Tân Sơn Nhất", ["SGN"]),
        ("Kerala", ["COK", "CCJ", "TRV"]),
        ("rajasthan", ["JAI", "JDH", "UDR"]),
        ("UAE", ["AUH", "DXB"]),
        ("Turkey", ["NAV", "IST", "SAW", "ASR"]),
        ("bombay", ["BOM"]),
        ("not found", []),
    ):
        page = client.get(AIRPORTS, params={"q": query}).json()
        assert [item["code"] for item in page["items"]] == codes, query
    kochi = client.get(AIRPORTS, params={"q": "COK"}).json()["items"][0]
    assert (kochi["state"], kochi["country"]) == ("Kerala", "India")
    everything = client.get(AIRPORTS, params={"limit": 100}).json()
    assert everything["total"] > len(everything["items"]) == 100
    assert everything["items"][0]["country"] == "India"
    all_items = client.get(AIRPORTS).json()["items"]
    page = client.get(AIRPORTS, params={"offset": 1, "limit": 2}).json()
    assert page == {"offset": 1, "total": everything["total"], "items": all_items[1:3]}
    for params in ({"limit": "101"}, {"q": "A" * 65}, {"offset": "-1"}, {"unknown": "extra"}):
        assert client.get(AIRPORTS, params=params).status_code == 422


def test_round_trip_is_synthetic_normalized_and_stateless(client: TestClient) -> None:
    result = client.post(PREVIEW, json=trip())
    assert result.status_code == 200
    assert result.headers["cache-control"] == "no-store"
    assert result.headers["referrer-policy"] == "no-referrer"
    assert "set-cookie" not in result.headers and "location" not in result.headers
    assert result.json()["source"] == "development_mock"
    offer = result.json()["offer"]
    assert UUID(offer["offer_id"]).version == 4
    assert offer["offer_id"] != client.post(PREVIEW, json=trip()).json()["offer"]["offer_id"]
    assert "reference" not in result.text and "provider" not in result.text
    assert offer["price_status"] == "synthetic" and offer["source"] == "development_mock"
    assert offer["price_minor"] == 1_800_000 and offer["currency"] == "INR"
    assert offer["price_basis"] == "party_total" and offer["taxes_included"] is None
    assert offer["baggage_allowance"] is None and offer["fare_conditions"] is None
    assert datetime.fromisoformat(offer["expires_at"]) - datetime.fromisoformat(
        offer["quoted_at"]
    ) == timedelta(minutes=5)
    out = offer["outbound"]
    assert out["stops"] == 1 and out["connections"] == ["DEL"]
    assert out["duration_minutes"] == 100 + 90 + 305
    assert out["segments"][0]["origin"]["timezone"] == "Asia/Kolkata"
    assert out["segments"][0]["departure"] == f"{day(10)}T08:00:00+05:30"
    assert out["segments"][-1]["arrival"] == f"{day(10)}T17:45:00+07:00"
    assert offer["inbound"]["segments"][0]["origin"]["code"] == "SGN"
    assert offer["inbound"]["segments"][-1]["destination"]["code"] == "NAG"
    assert offer["inbound"]["segments"][-1]["arrival"].startswith(day(17))
    assert client.get(f"/api/v1/flights/offers/{offer['offer_id']}").status_code == 404
    assert client.post("/api/v1/booking-intents", json={}).status_code == 413


@pytest.mark.parametrize("cabin", ["economy", "premium_economy", "business", "first"])
def test_one_way_direct(client: TestClient, cabin: str) -> None:
    body = trip(origin="DEL", journey="one_way", cabin=cabin, direct_only=True)
    del body["return_date"]
    offer = client.post(PREVIEW, json=body).json()["offer"]
    assert offer["cabin"] == cabin and offer["inbound"] is None
    assert offer["outbound"]["stops"] == 0 and not offer["outbound"]["connections"]


def test_unmatched_search_is_not_availability(client: TestClient) -> None:
    for body in (trip(direct_only=True), trip(origin="BLR"), trip(origin="DPS", destination="NAG")):
        assert client.post(PREVIEW, json=body).json() == {
            "source": "development_mock",
            "offer": None,
        }


@pytest.mark.parametrize(
    "invalid",
    [
        {"origin": "XXX"},
        {"origin": "nag"},
        {"destination": "NAG"},
        {"destination": "NAGP"},
        {"journey": "multi_city"},
        {"journey": "one_way"},
        {"return_date": None},
        {"return_date": day(9)},
        {"return_date": day(366)},
        {"departure_date": day(-1)},
        {"departure_date": "2027-02-29"},
        {"departure_date": day(2) + "T00:00:00"},
        {"departure_date": 0},
        {"cabin": "suite"},
        {"direct_only": "true"},
        {"nearby_airports": True},
        {"passengers": {"adults": 0, "children": 1, "infants": 0}},
        {"passengers": {"adults": 1, "children": 0, "infants": 2}},
        {"passengers": {"adults": 8, "children": 2, "infants": 0}},
        {"passengers": {"adults": 1, "children": -1, "infants": 0}},
        {"passengers": {"adults": True, "children": 0, "infants": 0}},
        {"passengers": {"adults": 1.5, "children": 0, "infants": 0}},
    ],
)
def test_strict_criteria(client: TestClient, invalid: dict[str, object]) -> None:
    with patch.object(DevelopmentFlights, "preview") as provider:
        response = client.post(PREVIEW, json=trip(**invalid))
        assert response.status_code == 422
        assert response.json()["code"] == "invalid_input"
        provider.assert_not_called()


def test_no_redirect_fields_raw_queries_or_leaked_inputs(client: TestClient) -> None:
    with patch("app.core.http.log.info") as log:
        for response in (
            client.get(CAPABILITIES + "?url=private-marker"),
            client.post(PREVIEW + "?name=private-marker", json=trip()),
            client.post(PREVIEW, json=trip(redirect="https://private-marker.invalid/")),
            client.post(PREVIEW, json=trip(passengers={"name": "private-marker"})),
        ):
            assert response.status_code == 422
            assert response.json()["request_id"] == response.headers["x-request-id"]
            assert "private-marker" not in response.text and "location" not in response.headers
        assert "private-marker" not in str(log.call_args_list)


def test_body_policy_is_path_method_and_media_specific(client: TestClient) -> None:
    headers = {"Content-Type": "application/json"}
    assert client.post(PREVIEW + "/", json=trip()).status_code == 413
    assert client.put(PREVIEW, json=trip()).status_code == 413
    assert client.post(AIRPORTS, json=trip()).status_code == 413
    assert client.post(PREVIEW, content=b"x" * 2049, headers=headers).status_code == 413
    assert client.post(PREVIEW, content=b"{", headers=headers).status_code == 422
    assert client.post(PREVIEW, content="{}").status_code == 415
    assert (
        client.post(PREVIEW, json=trip(), headers={"Content-Encoding": "gzip"}).status_code == 415
    )
    result = client.post(PREVIEW, json=trip(), headers={"Transfer-Encoding": "chunked"})
    assert result.status_code == 413


def test_distinct_limits_and_safe_outages(client: TestClient) -> None:
    limit = AsyncMock(side_effect=[0, 0, 8, RedisDown("private-marker"), 0])
    with (
        patch.object(app.state.runtime.redis, "eval", limit),
        patch.object(DevelopmentFlights, "preview", side_effect=TimeoutError("private-marker")),
        patch("app.core.http.log.info") as log,
    ):
        client.get(AIRPORTS)
        client.get(CAPABILITIES)
        result = client.post(PREVIEW, json=trip(), headers={"X-Forwarded-For": "192.0.2.3"})
        assert result.status_code == 429 and result.headers["retry-after"] == "8"
        for _ in range(2):
            result = client.post(PREVIEW, json=trip())
            assert result.status_code == 503
            assert "private-marker" not in result.text + str(log.call_args_list)
        keys = [call.args[2] for call in limit.await_args_list]
        assert keys[2] == keys[3] == keys[4] and len(set(keys)) == 3
        assert all(key.startswith("read:") and "192.0.2.3" not in key for key in keys)


def test_reject_invalid_provider_data_and_stale_prices() -> None:
    search = FlightSearch.model_validate(trip())
    quote = asyncio.run(DevelopmentFlights().preview(search))
    assert quote is not None
    assert quote.search_reference not in repr(quote) and quote.offer_reference not in repr(quote)
    for bad in (
        replace(quote, expires_at=quote.quoted_at),
        replace(quote, price_minor=-1),
        replace(quote, inbound=None),
        replace(quote, outbound=quote.outbound[::-1]),
        replace(quote, outbound=quote.outbound[1:]),
    ):
        with pytest.raises(ValueError):
            normalize(search, bad)
    with pytest.raises(ValueError):
        normalize(FlightSearch.model_validate(trip(direct_only=True)), quote)
