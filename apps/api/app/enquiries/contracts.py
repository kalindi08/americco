"""Planner enquiry contract (LEAD-01). Contact fields never appear in logs or responses."""

import re
from datetime import UTC, date, datetime, timedelta
from itertools import pairwise
from typing import Annotated, Literal, Self
from uuid import UUID

from pydantic import BaseModel, BeforeValidator, ConfigDict, Field, StrictInt, model_validator

from app.flights.airports import Iata

HORIZON = timedelta(days=366)
Place = Annotated[str, Field(max_length=40, pattern=r"^[a-z0-9]+(-[a-z0-9]+)*$")]
Line = Annotated[str, Field(pattern=r"^[^\x00-\x1f\x7f]*$")]


def _calendar_day(value: object) -> object:
    # Pydantic also accepts Unix timestamps for date fields by default.
    if not isinstance(value, str) or not re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", value):
        raise ValueError("Expected an ISO calendar date")
    return value


Day = Annotated[date, BeforeValidator(_calendar_day)]


class Contract(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True, hide_input_in_errors=True)


def _within_horizon(*days: date | None) -> None:
    # Visitors ahead of UTC may already be on the next calendar day.
    today = datetime.now(UTC).date()
    for day in days:
        if day is not None and not today - timedelta(days=1) <= day <= today + HORIZON:
            raise ValueError("Date outside the planning window")


class EnquiryParty(Contract):
    adults: StrictInt = Field(ge=1, le=9)
    children: StrictInt = Field(ge=0, le=8)
    infants: StrictInt = Field(ge=0, le=4)

    @model_validator(mode="after")
    def validate_party(self) -> Self:
        if self.infants > self.adults or self.adults + self.children + self.infants > 9:
            raise ValueError("Invalid travelling party")
        return self


class EnquiryLeg(Contract):
    origin: Iata
    destination: Iata
    departure_date: Day

    @model_validator(mode="after")
    def validate_leg(self) -> Self:
        if self.origin == self.destination:
            raise ValueError("Origin and destination must differ")
        _within_horizon(self.departure_date)
        return self


class FlightEnquiry(Contract):
    kind: Literal["flight"]
    journey: Literal["one_way", "round_trip", "multi_city"]
    legs: tuple[EnquiryLeg, ...] = Field(min_length=1, max_length=4)
    return_date: Day | None = None
    passengers: EnquiryParty
    cabin: Literal["economy", "premium_economy", "business", "first"]

    @model_validator(mode="after")
    def validate_journey(self) -> Self:
        multi = self.journey == "multi_city"
        if (len(self.legs) >= 2) != multi:
            raise ValueError("Leg count does not match the journey")
        if (self.return_date is not None) != (self.journey == "round_trip"):
            raise ValueError("Return date does not match the journey")
        if any(b.departure_date < a.departure_date for a, b in pairwise(self.legs)):
            raise ValueError("Flights must be in date order")
        if self.return_date is not None and self.return_date < self.legs[0].departure_date:
            raise ValueError("Return must follow departure")
        _within_horizon(self.return_date)
        return self


class StayEnquiry(Contract):
    kind: Literal["stay"]
    city: Place
    check_in: Day
    check_out: Day
    rooms: StrictInt = Field(ge=1, le=5)
    adults: StrictInt = Field(ge=1, le=10)
    children: StrictInt = Field(ge=0, le=6)

    @model_validator(mode="after")
    def validate_stay(self) -> Self:
        if not 1 <= (self.check_out - self.check_in).days <= 30:
            raise ValueError("Stays run from 1 to 30 nights")
        if self.adults < self.rooms:
            raise ValueError("Each room needs an adult")
        _within_horizon(self.check_in, self.check_out)
        return self


class BusEnquiry(Contract):
    kind: Literal["bus"]
    origin: Place
    destination: Place
    travel_date: Day
    seats: StrictInt = Field(ge=1, le=6)

    @model_validator(mode="after")
    def validate_ride(self) -> Self:
        if self.origin == self.destination:
            raise ValueError("Origin and destination must differ")
        _within_horizon(self.travel_date)
        return self


HolidayStyle = Literal["beach", "mountains", "culture", "city"]
BudgetBand = Literal[
    "not_specified",
    "under_50000",
    "50000_100000",
    "100000_200000",
    "over_200000",
]
Preference = Annotated[Line, Field(max_length=80)]


class HolidayEnquiry(Contract):
    kind: Literal["holiday", "package", "customize"]
    destination: Place | None = None
    package: Annotated[str, Field(max_length=64, pattern=r"^[a-z0-9]+(-[a-z0-9]+)*$")] | None = None
    party: EnquiryParty
    departure_city: Annotated[Line, Field(max_length=40)] | None = None
    travel_start: Day | None = None
    travel_end: Day | None = None
    flexible_dates: bool = False
    holiday_type: HolidayStyle | None = None
    hotel_preference: Preference | None = None
    transfer_preference: Preference | None = None
    budget: BudgetBand | None = None

    @model_validator(mode="after")
    def validate_holiday(self) -> Self:
        if self.kind == "package" and self.package is None:
            raise ValueError("Package required")
        if self.kind != "package" and self.destination is None and self.package is None:
            raise ValueError("Destination required")
        if self.flexible_dates and (self.travel_start or self.travel_end):
            raise ValueError("Flexible dates cannot include a fixed range")
        if (self.travel_start is None) != (self.travel_end is None):
            raise ValueError("Travel dates need a start and an end")
        if (
            self.travel_start is not None
            and self.travel_end is not None
            and self.travel_end < self.travel_start
        ):
            raise ValueError("Travel end must follow the start")
        _within_horizon(self.travel_start, self.travel_end)
        for value in (
            self.departure_city,
            self.hotel_preference,
            self.transfer_preference,
        ):
            if value is not None and not value.strip():
                raise ValueError("Empty preference")
        return self


CallbackWindow = Literal["morning", "afternoon", "evening"]


class CallbackEnquiry(Contract):
    kind: Literal["callback"]
    preferred_date: Day | None = None
    preferred_window: CallbackWindow | None = None

    @model_validator(mode="after")
    def validate_callback(self) -> Self:
        _within_horizon(self.preferred_date)
        return self


class EnquiryRequest(Contract):
    trip: Annotated[
        FlightEnquiry | StayEnquiry | BusEnquiry | HolidayEnquiry | CallbackEnquiry,
        Field(discriminator="kind"),
    ]
    name: Annotated[Line, Field(min_length=2, max_length=80)]
    email: (
        Annotated[str, Field(max_length=254, pattern=r"^[^@\s]{1,64}@[^@\s]+\.[^@\s]+$")] | None
    ) = None
    phone: Annotated[str, Field(max_length=20, pattern=r"^\+?[0-9][0-9 ()-]{6,18}$")] | None = None
    contact_by: Literal["email", "phone"]
    message: Annotated[str, Field(max_length=1000, pattern=r"^[^\x00-\x09\x0b-\x1f\x7f]*$")] = ""
    consent: Literal[True]
    # Hidden from people. Automated submissions tend to fill it in.
    website: Annotated[Line, Field(max_length=200)] = ""
    elapsed_ms: StrictInt = Field(ge=0, le=86_400_000)
    idempotency_key: UUID | None = None

    @model_validator(mode="after")
    def validate_contact(self) -> Self:
        if not self.name.strip():
            raise ValueError("Name required")
        if getattr(self, self.contact_by) is None:
            raise ValueError("The chosen contact method is missing")
        if self.trip.kind == "callback" and (self.phone is None or self.contact_by != "phone"):
            raise ValueError("Callback requests need a phone number")
        return self


class EnquiryReceipt(Contract):
    status: Literal["received"] = "received"
    reference: str | None = None
