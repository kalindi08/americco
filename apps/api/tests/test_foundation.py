"""INF-01, FR-15/20 and PARTNER-POC (local contract only)."""

import asyncio
from collections.abc import AsyncIterator, Iterator
from contextlib import asynccontextmanager
from typing import Literal
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from fastapi.testclient import TestClient
from pydantic import SecretStr, ValidationError
from redis.exceptions import ConnectionError as RedisDown

from app.core.config import DatabaseSettings, Settings
from app.core.runtime import Runtime
from app.integrations.fastmytrip import adapter
from app.main import app
from app.seed import seed


@pytest.fixture
def local(monkeypatch: pytest.MonkeyPatch) -> None:
    for field in ("DB_PASSWORD", "REDIS_PASSWORD", "RATE_KEY", "INTAKE_PASSWORD", "STAFF_PASSWORD"):
        monkeypatch.setenv(field, "x" * 40)
    monkeypatch.setenv("ENQUIRY_KEY", "ab" * 32)
    monkeypatch.setenv("APP_ENV", "development")
    monkeypatch.setenv("FASTMYTRIP_MODE", "development_mock")


@pytest.fixture
def client(local: None) -> Iterator[TestClient]:
    with TestClient(app) as http:
        yield http


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("APP_ENV", "test"),
        ("DB_PASSWORD", "too-short"),
        ("DB_USER", "americco_migrator"),
        ("FASTMYTRIP_MODE", "live"),
        ("REDIS_HOST", "unapproved.invalid"),
        ("ENQUIRY_KEY", "zz" * 32),
        ("ENQUIRY_KEY", "ab" * 16),
        ("INTAKE_PASSWORD", "too-short"),
        ("STAFF_PASSWORD", "too-short"),
    ],
)
def test_invalid_config(
    local: None, monkeypatch: pytest.MonkeyPatch, field: str, value: str
) -> None:
    monkeypatch.setenv(field, value)
    with pytest.raises(ValidationError) as err:
        Settings()
    assert "too-short" not in str(err.value)


def test_production(local: None, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("APP_ENV", "production")
    with pytest.raises(ValidationError):
        Settings()
    monkeypatch.setenv("FASTMYTRIP_MODE", "disabled")
    assert not Settings().preview_flights
    monkeypatch.setenv("SAMPLE_FLIGHTS", "true")
    settings = Settings()
    assert settings.enquiries == "disabled"
    assert settings.preview_catalog and settings.preview_flights
    assert adapter(settings).capabilities().source == "disabled"


@pytest.mark.parametrize(("env", "local_service"), [("development", True), ("production", False)])
def test_seed_loads_sample_holidays_in_every_preview(
    env: Literal["development", "production"], local_service: bool
) -> None:
    conn = AsyncMock()

    @asynccontextmanager
    async def begin() -> AsyncIterator[AsyncMock]:
        yield conn

    engine = MagicMock(begin=begin, dispose=AsyncMock())
    settings = DatabaseSettings(
        app_env=env, db_user="americco_seed", db_password=SecretStr("x" * 40)
    )
    with (
        patch("app.seed.create_async_engine", return_value=engine),
        patch("app.seed.catalog_import.load_photos", AsyncMock()) as photos,
        patch("app.seed.catalog_import.load_categories", AsyncMock()) as categories,
        patch("app.seed.destination_import.load", AsyncMock()) as places,
        patch("app.seed.catalog_import.load_packages", AsyncMock()) as packages,
        patch("app.seed.ensure_local_staff", AsyncMock()),
        patch("app.seed.Path.is_file", return_value=False),
    ):
        asyncio.run(seed(settings))
    assert photos.called and places.called and packages.called and categories.called
    assert conn.execute.await_count == (3 if local_service else 2)
    with pytest.raises(RuntimeError):
        asyncio.run(seed(settings.model_copy(update={"db_user": "americco_reader"})))


def test_default_disabled(local: None, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("FASTMYTRIP_MODE")
    settings = Settings()
    assert adapter(settings).capabilities().source == "disabled"
    assert "x" * 40 not in repr(settings)


def test_no_booking(client: TestClient) -> None:
    with patch.object(app.state.runtime.redis, "eval", AsyncMock(return_value=0)):
        result = client.get("/api/v1/status")
    assert result.json() == {
        "version": "1",
        "partner": {
            "source": "development_mock",
            "handoff": False,
            "revalidation": False,
            "status_verification": False,
        },
    }
    assert "access-control-allow-origin" not in result.headers
    assert result.headers["cache-control"] == "no-store"


@pytest.mark.parametrize(
    ("path", "code"),
    [
        ("/admin", 404),
        ("/api/v1/admin", 404),
        ("/api/v1/booking-intents", 404),
        ("/api/v1/status?version=private-value", 422),
        ("/api/v1/status?redirect=private-value", 422),
        ("/api/v1/status/", 404),
        ("/private-value", 404),
    ],
)
def test_no_echo(client: TestClient, path: str, code: int) -> None:
    with patch("app.core.http.log.info") as log:
        result = client.get(
            path, headers={"X-Request-ID": "private-value", "Origin": "https://unsafe.invalid"}
        )
    assert result.status_code == code
    assert result.json()["request_id"] == result.headers["x-request-id"]
    assert "access-control-allow-origin" not in result.headers
    assert "private-value" not in result.text + str(log.call_args)


def test_no_body_or_mutations(client: TestClient) -> None:
    assert client.post("/api/v1/status").status_code == 405
    assert client.post("/api/v1/status", content=b"blocked").status_code == 413


def test_dependency_down(client: TestClient) -> None:
    with patch.object(Runtime, "check", side_effect=TimeoutError("private-value")):
        assert client.get("/health/live").json() == {"status": "ok"}
        result = client.get("/health/ready")
        assert result.status_code == 503
        assert "private-value" not in result.text


def test_limits_and_outage(client: TestClient) -> None:
    limit = AsyncMock(side_effect=[3, RedisDown("hidden"), RuntimeError("hidden")])
    with patch.object(app.state.runtime.redis, "eval", limit):
        result = client.get("/api/v1/status", headers={"X-Forwarded-For": "192.0.2.1"})
        assert result.status_code == 429
        assert result.headers["retry-after"] == "3"
        for code in (503, 500):
            result = client.get("/api/v1/status")
            assert result.status_code == code
            assert "hidden" not in result.text
        assert len({call.args[2] for call in limit.await_args_list}) == 1
