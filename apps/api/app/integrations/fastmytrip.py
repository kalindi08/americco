"""Local boundary only. No approved network routes or reservation capabilities."""

from typing import Literal, Protocol

from pydantic import BaseModel, ConfigDict

from app.core.config import Settings


class Capabilities(BaseModel):
    model_config = ConfigDict(frozen=True, extra="forbid")
    source: Literal["disabled", "development_mock"]
    handoff: Literal[False] = False
    revalidation: Literal[False] = False
    status_verification: Literal[False] = False


class FastMyTrip(Protocol):
    def capabilities(self) -> Capabilities: ...


class Disabled:
    def capabilities(self) -> Capabilities:
        return Capabilities(source="disabled")


class DevelopmentMock:
    def capabilities(self) -> Capabilities:
        return Capabilities(source="development_mock")


def adapter(settings: Settings) -> FastMyTrip:
    if settings.app_env == "development" and settings.fastmytrip_mode == "development_mock":
        return DevelopmentMock()
    return Disabled()
