"""Local boundary only. No approved network routes or reservation capabilities."""

from collections.abc import Mapping
from typing import Literal, Protocol

from pydantic import BaseModel, ConfigDict, Field

from app.core.config import Settings

Source = Literal["disabled", "development_mock"]
ClosedReason = Literal["disabled", "development_mock", "no_contract"]

# Public FastMyTrip pages show passenger and payment collection after search.
# Those values must never enter an Americco handoff query string.
FORBIDDEN_QUERY = frozenset(
    {
        "name",
        "first_name",
        "last_name",
        "full_name",
        "email",
        "phone",
        "mobile",
        "passport",
        "passenger",
        "passengers",
        "dob",
        "date_of_birth",
        "card",
        "cvv",
        "pan",
    }
)


class Capabilities(BaseModel):
    model_config = ConfigDict(frozen=True, extra="forbid")
    source: Source
    handoff: Literal[False] = False
    revalidation: Literal[False] = False
    status_verification: Literal[False] = False


class HandoffRequest(BaseModel):
    """Opaque local references only. No passenger or payment fields."""

    model_config = ConfigDict(frozen=True, extra="forbid", hide_input_in_errors=True)
    offer_id: str = Field(min_length=8, max_length=64, pattern=r"^[A-Za-z0-9_-]+$")
    search_id: str | None = Field(
        default=None, min_length=8, max_length=64, pattern=r"^[A-Za-z0-9_-]+$"
    )


class ClosedAttempt(BaseModel):
    model_config = ConfigDict(frozen=True, extra="forbid")
    available: Literal[False] = False
    reason: ClosedReason
    destination: None = None
    status: Literal["unknown"] = "unknown"


class FastMyTrip(Protocol):
    def capabilities(self) -> Capabilities: ...

    def begin_handoff(self, request: HandoffRequest | None = None) -> ClosedAttempt: ...

    def revalidate(self, offer_id: str) -> ClosedAttempt: ...

    def verify_status(self, reference: str) -> ClosedAttempt: ...


def reject_sensitive_query(params: Mapping[str, str]) -> None:
    """Refuse passenger, contact or payment keys in any proposed handoff query."""
    names = {key.lower() for key in params}
    if names & FORBIDDEN_QUERY:
        raise ValueError("Passenger data cannot enter a handoff query string")


class ClosedAdapter:
    def __init__(self, source: Source) -> None:
        self._source = source

    def capabilities(self) -> Capabilities:
        return Capabilities(source=self._source)

    def begin_handoff(self, request: HandoffRequest | None = None) -> ClosedAttempt:
        del request
        return self._closed()

    def revalidate(self, offer_id: str) -> ClosedAttempt:
        del offer_id
        return self._closed()

    def verify_status(self, reference: str) -> ClosedAttempt:
        del reference
        return self._closed()

    def _closed(self) -> ClosedAttempt:
        reason: ClosedReason = "disabled" if self._source == "disabled" else "development_mock"
        return ClosedAttempt(reason=reason)


class Disabled(ClosedAdapter):
    def __init__(self) -> None:
        super().__init__("disabled")


class DevelopmentMock(ClosedAdapter):
    def __init__(self) -> None:
        super().__init__("development_mock")


def adapter(settings: Settings) -> FastMyTrip:
    if settings.app_env == "development" and settings.fastmytrip_mode == "development_mock":
        return DevelopmentMock()
    return Disabled()
