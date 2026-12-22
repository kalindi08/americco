"""Local adapter contract. It does not describe or call a FastMyTrip endpoint."""

from dataclasses import dataclass, field
from datetime import UTC, date, datetime, time, timedelta, timezone
from itertools import pairwise
from typing import Protocol, get_args
from uuid import uuid4

from app.core.config import Settings
from app.flights.airports import AIRPORTS
from app.flights.contracts import (
    MAX_TRAVELLERS,
    PREVIEW_HORIZON,
    Cabin,
    FlightCapabilities,
    FlightSearch,
    FlightSegment,
    Journey,
)


@dataclass(frozen=True)
class ProviderQuote:
    search_reference: str = field(repr=False)
    offer_reference: str = field(repr=False)
    outbound: tuple[FlightSegment, ...]
    inbound: tuple[FlightSegment, ...] | None
    price_minor: int
    quoted_at: datetime
    expires_at: datetime


class FlightProvider(Protocol):
    def capabilities(self) -> FlightCapabilities: ...

    async def preview(self, search: FlightSearch) -> ProviderQuote | None: ...


# These synthetic fixtures cover only fixed-offset locations in the test window.
# Do not infer an offset, schedule, carrier, fare or availability for other routes.
_OFFSETS = {
    "Asia/Kolkata": 330,
    "Asia/Makassar": 480,
    "Asia/Dubai": 240,
    "Asia/Ho_Chi_Minh": 420,
    "Asia/Singapore": 480,
}
_MINUTES_FROM_DEL = {"BLR": 170, "BOM": 130, "DPS": 475, "NAG": 100, "SGN": 305, "SIN": 345}
_DIRECT = {frozenset(("DEL", code)): minutes for code, minutes in _MINUTES_FROM_DEL.items()}
_DIRECT[frozenset(("BOM", "DXB"))] = 195


def _zone(code: str) -> timezone:
    return timezone(timedelta(minutes=_OFFSETS[AIRPORTS[code].timezone]))


def _segments(route: tuple[str, ...], day: date, hour: int) -> tuple[FlightSegment, ...]:
    departure = datetime.combine(day, time(hour), _zone(route[0]))
    segments = []
    for origin, destination in pairwise(route):
        duration = timedelta(minutes=_DIRECT[frozenset((origin, destination))])
        arrival = (departure + duration).astimezone(_zone(destination))
        segments.append(
            FlightSegment(
                origin=AIRPORTS[origin],
                destination=AIRPORTS[destination],
                departure=departure,
                arrival=arrival,
            )
        )
        departure = arrival + timedelta(minutes=90)
    return tuple(segments)


class DevelopmentFlights:
    def capabilities(self) -> FlightCapabilities:
        today = datetime.now(UTC).date()
        return FlightCapabilities(
            source="development_mock",
            journeys=get_args(Journey),
            cabins=get_args(Cabin),
            children=True,
            infants=True,
            max_travellers=MAX_TRAVELLERS,
            direct_only=True,
            earliest_date=today,
            latest_date=today + PREVIEW_HORIZON,
        )

    async def preview(self, search: FlightSearch) -> ProviderQuote | None:
        route: tuple[str, ...] = (search.origin, search.destination)
        if frozenset(route) == {"NAG", "SGN"} and not search.direct_only:
            route = (search.origin, "DEL", search.destination)
        elif frozenset(route) not in _DIRECT:
            return None

        now = datetime.now(UTC)
        outbound = _segments(route, search.departure_date, 8)
        if outbound[0].departure <= now:
            return None
        inbound = None
        if search.return_date:
            inbound = _segments(route[::-1], search.return_date, 18)
            if inbound[0].departure <= outbound[-1].arrival:
                return None

        # Arbitrary test amounts in paise. Never a price estimate or a sellable fare.
        party = search.passengers
        total = 500_000 * party.adults + 350_000 * party.children + 50_000 * party.infants
        factor = {"economy": 1, "premium_economy": 2, "business": 3, "first": 4}[search.cabin]
        return ProviderQuote(
            search_reference=uuid4().hex,
            offer_reference=uuid4().hex,
            outbound=outbound,
            inbound=inbound,
            price_minor=total * factor * (2 if inbound else 1),
            quoted_at=now,
            expires_at=min(now + timedelta(minutes=5), outbound[0].departure.astimezone(UTC)),
        )


def provider_for(settings: Settings) -> FlightProvider | None:
    if settings.app_env == "development" and settings.fastmytrip_mode == "development_mock":
        return DevelopmentFlights()
    return None
