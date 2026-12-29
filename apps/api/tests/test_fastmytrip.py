"""DISC-01 / PARTNER-POC: FastMyTrip adapter stays closed."""

from unittest.mock import MagicMock

import pytest
from pydantic import ValidationError

from app.core.config import Settings
from app.integrations.fastmytrip import (
    DevelopmentMock,
    Disabled,
    HandoffRequest,
    adapter,
    reject_sensitive_query,
)


@pytest.fixture
def local(monkeypatch: pytest.MonkeyPatch) -> None:
    for field in ("DB_PASSWORD", "REDIS_PASSWORD", "RATE_KEY", "INTAKE_PASSWORD", "STAFF_PASSWORD"):
        monkeypatch.setenv(field, "x" * 40)
    monkeypatch.setenv("ENQUIRY_KEY", "ab" * 32)
    monkeypatch.setenv("APP_ENV", "development")
    monkeypatch.setenv("FASTMYTRIP_MODE", "development_mock")


def test_disabled_and_mock_never_hand_off(local: None, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("FASTMYTRIP_MODE", raising=False)
    disabled = adapter(Settings())
    assert disabled.capabilities().model_dump() == {
        "source": "disabled",
        "handoff": False,
        "revalidation": False,
        "status_verification": False,
    }
    request = HandoffRequest(offer_id="offer_abc123")
    for partner in (Disabled(), DevelopmentMock(), disabled):
        caps = partner.capabilities()
        assert caps.handoff is False
        assert caps.revalidation is False
        assert caps.status_verification is False
        for result in (
            partner.begin_handoff(request),
            partner.begin_handoff(),
            partner.revalidate("offer_abc123"),
            partner.verify_status("booking_abc123"),
        ):
            assert result.available is False
            assert result.destination is None
            assert result.status == "unknown"
            assert result.reason in {"disabled", "development_mock", "no_contract"}


def test_handoff_request_rejects_passenger_fields() -> None:
    with pytest.raises(ValidationError) as err:
        HandoffRequest.model_validate(
            {"offer_id": "offer_abc123", "email": "private-marker@example.invalid"}
        )
    assert "private-marker" not in str(err.value)
    with pytest.raises(ValueError, match="Passenger data"):
        reject_sensitive_query({"offer_id": "offer_abc123", "passport": "private-marker"})
    reject_sensitive_query({"offer_id": "offer_abc123", "cabin": "economy"})


def test_adapter_makes_no_network_call(monkeypatch: pytest.MonkeyPatch) -> None:
    blocked = MagicMock(side_effect=AssertionError("network"))
    monkeypatch.setattr("urllib.request.urlopen", blocked)
    mock = DevelopmentMock()
    mock.begin_handoff(HandoffRequest(offer_id="offer_abc123"))
    mock.revalidate("offer_abc123")
    mock.verify_status("booking_abc123")
    blocked.assert_not_called()


def test_live_mode_is_rejected(local: None, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("FASTMYTRIP_MODE", "live")
    with pytest.raises(ValidationError):
        Settings()
