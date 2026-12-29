import { useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  Info,
  PlaneTakeoff,
  UsersRound,
  Tags,
} from "lucide-react";
import { budgetBands, holidayStyles, type HolidayEnquiry } from "./model";
import { Scene } from "../form/scene";
import { isPhotograph, type Photograph } from "../home/photography";
import { partyLabel } from "../home/flights";

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
export function TripSummary({
  trip,
  photo,
  label,
}: {
  trip: HolidayEnquiry;
  photo?: Photograph;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const {
    destination,
    party,
    travel_start: start,
    travel_end: end,
    departure_city: city,
    flexible_dates: flexible,
    holiday_type: style,
    budget,
  } = trip;
  const name =
    photo ??
    (trip.package ? null : destination === "indonesia" ? "bali" : destination);
  const route =
    [city?.trim(), label].filter(Boolean).join(" → ") || "Choose a destination";
  const nights =
    start && end ? (Date.parse(end) - Date.parse(start)) / 86400000 : 0;
  const dates = flexible
    ? "Flexible dates"
    : [start, end]
        .map((d) => (d ? dateFormat.format(new Date(d)) : null))
        .filter(Boolean)
        .join(" – ") || "Dates to decide";
  const details = [
    style && holidayStyles[style],
    budget && budgetBands[budget],
    trip.hotel_preference && "Hotel · " + trip.hotel_preference,
    trip.transfer_preference && "Transfer · " + trip.transfer_preference,
  ].filter(Boolean);
  return (
    <aside
      className="quote-summary"
      aria-label="Your trip"
      data-expanded={open}
    >
      <div className="quote-overview">
        {name && isPhotograph(name) && (
          <div className="quote-image">
            <Scene name={name} sizes="(max-width:820px) 100px, 420px" />
          </div>
        )}
        <div aria-live="polite" className="quote-facts">
          <h2>Your trip</h2>
          <p>
            <PlaneTakeoff />
            <span>{route}</span>
          </p>
          <p>
            <CalendarDays />
            <span key={dates}>
              {dates}
              {nights > 0
                ? " · " + nights + (nights === 1 ? " night" : " nights")
                : ""}
            </span>
          </p>
          <p>
            <UsersRound />
            <span key={partyLabel(party)}>{partyLabel(party)}</span>
          </p>
        </div>
        <button
          type="button"
          aria-label="Trip summary details"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <ChevronDown />
        </button>
      </div>
      <div className="quote-more">
        <div>
          {details.map((detail, i) => (
            <p key={i}>
              <Tags />
              <span>{detail}</span>
            </p>
          ))}
          <p>
            <Info />
            This is a quote request. Prices and bookings are unconfirmed.
          </p>
        </div>
      </div>
    </aside>
  );
}
