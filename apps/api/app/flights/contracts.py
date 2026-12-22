"""Public Americco contracts. Provider references never belong in these schemas."""

import re
from datetime import UTC, date, datetime, timedelta
from itertools import pairwise
from typing import Literal, Self
from uuid import UUID

from pydantic import (
    AwareDatetime,
    BaseModel,
    ConfigDict,
    Field,
    StrictBool,
    StrictInt,
    computed_field,
    field_validator,
    model_validator,
)

from app.flights.airports import AIRPORTS, Airport, Iata

Journey = Literal["one_way", "round_trip"]
Cabin = Literal["economy", "premium_economy", "business", "first"]
MAX_TRAVELLERS = 9
PREVIEW_HORIZON = timedelta(days=365)


class Contract(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True, hide_input_in_errors=True)


class FlightCapabilities(Contract):
    source: Literal["disabled", "development_mock"]
    journeys: tuple[Journey, ...] = ()
    cabins: tuple[Cabin, ...] = ()
    children: bool = False
    infants: bool = False
    max_travellers: int = 0
    direct_only: bool = False
    nearby_airports: Literal[False] = False
    live_inventory: Literal[False] = False
    revalidation: Literal[False] = False
    handoff: Literal[False] = False
    earliest_date: date | None = None
    latest_date: date | None = None


class Passengers(Contract):
    adults: StrictInt = Field(ge=1, le=MAX_TRAVELLERS)
    children: StrictInt = Field(ge=0, le=MAX_TRAVELLERS - 1)
    infants: StrictInt = Field(ge=0, le=MAX_TRAVELLERS // 2)

    @model_validator(mode="after")
    def validate_party(self) -> Self:
        count = self.adults + self.children + self.infants
        if self.infants > self.adults or count > MAX_TRAVELLERS:
            raise ValueError("Invalid travelling party")
        return self


class FlightSearch(Contract):
    journey: Journey
    origin: Iata
    destination: Iata
    departure_date: date
    return_date: date | None = None
    passengers: Passengers
    cabin: Cabin
    direct_only: StrictBool

    @field_validator("departure_date", "return_date", mode="before")
    @classmethod
    def calendar_day(cls, value: object) -> object:
        # Pydantic also accepts Unix timestamps for date fields by default.
        if value is not None and (
            not isinstance(value, str) or not re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", value)
        ):
            raise ValueError("Expected an ISO calendar date")
        return value

    @model_validator(mode="after")
    def validate_route(self) -> Self:
        if self.origin == self.destination or any(
            code not in AIRPORTS for code in (self.origin, self.destination)
        ):
            raise ValueError("Choose two different supported airports")
        if (self.journey == "round_trip") != (self.return_date is not None):
            raise ValueError("Only a round trip requires a return date")
        today = datetime.now(UTC).date()
        last = self.return_date or self.departure_date
        if not today <= self.departure_date <= last <= today + PREVIEW_HORIZON:
            raise ValueError("Dates outside the preview window")
        return self


class Airline(Contract):
    code: str = Field(pattern=r"^[A-Z0-9]{2}$")
    name: str = Field(min_length=1, max_length=100)


class FlightSegment(Contract):
    origin: Airport
    destination: Airport
    departure: AwareDatetime
    arrival: AwareDatetime
    flight_number: str | None = Field(default=None, max_length=10)
    marketing_carrier: Airline | None = None
    operating_carrier: Airline | None = None

    @model_validator(mode="after")
    def valid_segment(self) -> Self:
        if self.origin.code == self.destination.code or self.departure >= self.arrival:
            raise ValueError("Invalid segment")
        return self


class FlightLeg(Contract):
    segments: tuple[FlightSegment, ...] = Field(min_length=1, max_length=4)
    self_transfer: bool | None

    @model_validator(mode="after")
    def connected(self) -> Self:
        for previous, following in pairwise(self.segments):
            if previous.arrival >= following.departure or previous.destination != following.origin:
                raise ValueError("Invalid connection")
        return self

    @computed_field
    def duration_minutes(self) -> int:
        elapsed = self.segments[-1].arrival - self.segments[0].departure
        return elapsed // timedelta(minutes=1)

    @computed_field
    def stops(self) -> int:
        return len(self.segments) - 1

    @computed_field
    def connections(self) -> list[str]:
        return [segment.destination.code for segment in self.segments[:-1]]


class FlightOffer(Contract):
    offer_id: UUID
    source: Literal["development_mock"]
    price_status: Literal["synthetic"]
    outbound: FlightLeg
    inbound: FlightLeg | None
    cabin: Cabin
    fare_class: str | None = None
    baggage_allowance: str | None = None
    fare_conditions: str | None = None
    taxes_included: bool | None = None
    fees_included: bool | None = None
    currency: Literal["INR"]
    price_basis: Literal["party_total"]
    price_minor: StrictInt = Field(gt=0, le=2**53 - 1)
    quoted_at: AwareDatetime
    expires_at: AwareDatetime


class FlightPreview(Contract):
    source: Literal["development_mock"]
    offer: FlightOffer | None
