import asyncio
from datetime import UTC, date, datetime
from uuid import uuid4

from app.flights.airports import AIRPORTS
from app.flights.contracts import FlightLeg, FlightOffer, FlightPreview, FlightSearch, FlightSegment
from app.flights.provider import FlightProvider, ProviderQuote


class UnsupportedSearch(Exception):
    pass


class ProviderUnavailable(Exception):
    pass


def _leg(
    segments: tuple[FlightSegment, ...], origin: str, destination: str, day: date, direct_only: bool
) -> FlightLeg:
    leg = FlightLeg(segments=segments, self_transfer=False)
    if (
        segments[0].origin != AIRPORTS[origin]
        or segments[-1].destination != AIRPORTS[destination]
        or segments[0].departure.date() != day
        or (direct_only and len(segments) != 1)
    ):
        raise ValueError("Provider itinerary does not match the request")
    return leg


def normalize(search: FlightSearch, quote: ProviderQuote) -> FlightOffer:
    outbound = _leg(
        quote.outbound, search.origin, search.destination, search.departure_date, search.direct_only
    )
    if not (quote.quoted_at <= datetime.now(UTC) < quote.expires_at <= quote.outbound[0].departure):
        raise ValueError("Invalid quote window")
    inbound = None
    if search.return_date and quote.inbound:
        inbound = _leg(
            quote.inbound, search.destination, search.origin, search.return_date, search.direct_only
        )
        if quote.inbound[0].departure <= quote.outbound[-1].arrival:
            raise ValueError("Overlapping journeys")
    elif search.return_date or quote.inbound is not None:
        raise ValueError("Unexpected or missing return")

    return FlightOffer(
        offer_id=uuid4(),
        source="development_mock",
        price_status="synthetic",
        outbound=outbound,
        inbound=inbound,
        cabin=search.cabin,
        price_basis="party_total",
        price_minor=quote.price_minor,
        currency="INR",
        quoted_at=quote.quoted_at,
        expires_at=quote.expires_at,
    )


async def preview(provider: FlightProvider, search: FlightSearch) -> FlightPreview:
    flags = provider.capabilities()
    party = search.passengers
    if (
        flags.source != "development_mock"
        or search.journey not in flags.journeys
        or search.cabin not in flags.cabins
        or (search.direct_only and not flags.direct_only)
        or (party.children and not flags.children)
        or (party.infants and not flags.infants)
        or party.adults + party.children + party.infants > flags.max_travellers
    ):
        raise UnsupportedSearch
    try:
        async with asyncio.timeout(2):
            quote = await provider.preview(search)
        offer = normalize(search, quote) if quote is not None else None
    except (OSError, ValueError, TypeError, KeyError) as exc:
        raise ProviderUnavailable from exc
    return FlightPreview(source="development_mock", offer=offer)
