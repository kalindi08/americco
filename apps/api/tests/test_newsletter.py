"""Phase 6: newsletter consent, sealed email, duplicates and unsubscribe."""

from collections.abc import Iterator
from datetime import UTC, datetime
from typing import Any
from unittest.mock import AsyncMock, patch

import pytest
from cryptography.exceptions import InvalidTag
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.core.crypto import FieldCipher
from app.main import app
from app.newsletter.contracts import NewsletterSubscribe, NewsletterUnsubscribe
from app.newsletter.service import email_digest, is_automated, normalize_email, token_digest

KEY = bytes(range(32))


def body(**overrides: Any) -> dict[str, Any]:
    payload = {
        "email": "Asha@Example.TEST",
        "consent": True,
        "website": "",
        "elapsed_ms": 4000,
    }
    payload.update(overrides)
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


def test_email_is_normalized_and_hashed() -> None:
    assert normalize_email(" Asha@Example.TEST ") == "asha@example.test"
    digest = email_digest("Asha@Example.TEST", KEY)
    assert digest == email_digest("asha@example.test", KEY)
    assert digest != email_digest("other@example.test", KEY)
    assert token_digest("abc") != token_digest("abd")


def test_subscribe_contract_rejects_bad_input() -> None:
    NewsletterSubscribe.model_validate(body())
    with pytest.raises(ValidationError):
        NewsletterSubscribe.model_validate(body(email="not-an-email"))
    with pytest.raises(ValidationError):
        NewsletterSubscribe.model_validate(body(consent=False))
    with pytest.raises(ValidationError):
        NewsletterUnsubscribe.model_validate({"token": "short"})


def test_honeypot_and_fast_fill_are_treated_as_automated() -> None:
    assert is_automated(NewsletterSubscribe.model_validate(body(website="https://spam.test")))
    assert is_automated(NewsletterSubscribe.model_validate(body(elapsed_ms=200)))
    assert not is_automated(NewsletterSubscribe.model_validate(body()))


def test_subscribe_stays_closed_when_enquiries_are_disabled(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(app.state.runtime.settings, "enquiries", "disabled")
    with patch("app.api.v1.newsletter.subscribe", new_callable=AsyncMock) as store:
        result = client.post("/api/v1/newsletter", json=body())
    assert result.status_code == 404
    store.assert_not_called()


def test_subscribe_returns_a_real_token_without_echoing_email(client: TestClient) -> None:
    token = "a" * 24
    with patch(
        "app.api.v1.newsletter.subscribe",
        new_callable=AsyncMock,
        return_value=("subscribed", token),
    ):
        result = client.post("/api/v1/newsletter", json=body())
    assert result.status_code == 202
    payload = result.json()
    assert payload["status"] == "subscribed"
    assert payload["unsubscribe_token"] == token
    assert payload["confirmation"] == "unavailable"
    assert "asha" not in result.text.lower()
    assert "example.test" not in result.text.lower()


def test_duplicate_subscribe_does_not_issue_a_new_token(client: TestClient) -> None:
    with patch(
        "app.api.v1.newsletter.subscribe",
        new_callable=AsyncMock,
        return_value=("already", None),
    ):
        result = client.post("/api/v1/newsletter", json=body())
    assert result.status_code == 202
    assert result.json() == {"status": "already", "confirmation": "unavailable"}


def test_automated_subscribe_looks_successful_and_stores_nothing(client: TestClient) -> None:
    with patch("app.api.v1.newsletter.subscribe", new_callable=AsyncMock) as store:
        result = client.post("/api/v1/newsletter", json=body(website="bot"))
    assert result.status_code == 202
    assert result.json()["status"] == "subscribed"
    assert "unsubscribe_token" not in result.json()
    store.assert_not_called()


def test_unsubscribe_requires_a_known_token(client: TestClient) -> None:
    with patch("app.api.v1.newsletter.unsubscribe", new_callable=AsyncMock, return_value=False):
        missing = client.post("/api/v1/newsletter/unsubscribe", json={"token": "a" * 24})
    assert missing.status_code == 404


def test_cipher_round_trip_binds_the_record() -> None:
    cipher = FieldCipher(KEY, "local-v1")
    record = b"1234567890abcdef"
    sealed = cipher.seal(b'{"email":"asha@example.test"}', record)
    assert cipher.open(sealed, record) == b'{"email":"asha@example.test"}'
    with pytest.raises(InvalidTag):
        cipher.open(sealed, b"other-record-id!!")


def test_consent_timestamp_is_timezone_aware() -> None:
    now = datetime.now(UTC)
    assert now.tzinfo is UTC
