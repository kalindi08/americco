import type { components } from "@americco/contracts";
import { shift, travellers } from "../home/flights";
import { matchPlaces } from "../search/suggest";

type Schema = components["schemas"];
export type Airport = Schema["Airport"];
export type Search = Schema["FlightSearch"];
export type Options = Pick<
  Schema["FlightCapabilities"],
  | "journeys"
  | "cabins"
  | "max_travellers"
  | "children"
  | "infants"
  | "direct_only"
> & {
  earliest_date: string;
  latest_date: string;
  airports: Airport[];
};
export type LegSummary = Pick<
  Schema["FlightLeg"],
  "connections" | "duration_minutes"
> &
  Pick<Schema["FlightSegment"], "departure" | "arrival">;
export type Sample = Pick<
  Schema["FlightOffer"],
  "price_minor" | "expires_at"
> & {
  outbound: LegSummary;
  inbound: LegSummary | null;
};
export type Preview =
  | { state: "sample"; sample: Sample }
  | {
      state:
        | "empty"
        | "disabled"
        | "invalid"
        | "timeout"
        | "limited"
        | "unavailable"
        | "expired";
    };

export const cabinNames = {
  economy: "Economy",
  premium_economy: "Premium economy",
  business: "Business",
  first: "First class",
} satisfies Record<Search["cabin"], string>;
export const journeyNames = {
  one_way: "One way",
  round_trip: "Round trip",
} satisfies Record<Search["journey"], string>;

export function calendarDay(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;
  const day = new Date(`${value}T00:00:00Z`);
  return (
    Number.isFinite(day.getTime()) && day.toISOString().slice(0, 10) === value
  );
}

// `to` comes from a destination page link; only a code the search offers is used.
export function initialSearch(options: Options, to?: string): Search {
  const codes = options.airports.map((item) => item.code);
  const wanted = to && codes.includes(to) ? to : "SGN";
  const origin =
    codes.includes("NAG") && wanted !== "NAG"
      ? "NAG"
      : codes.find((code) => code !== wanted)!;
  const destination =
    codes.includes(wanted) && origin !== wanted
      ? wanted
      : codes.find((code) => code !== origin)!;
  const date = (offset: number) => {
    const value = shift(options.earliest_date, offset);
    return value > options.latest_date ? options.latest_date : value;
  };
  return {
    journey: options.journeys.includes("round_trip") ? "round_trip" : "one_way",
    origin,
    destination,
    departure_date: date(21),
    return_date: date(27),
    passengers: { adults: 1, children: 0, infants: 0 },
    cabin: options.cabins[0]!,
    direct_only: false,
  };
}

export type Problems = Partial<
  Record<
    | "journey"
    | "origin"
    | "destination"
    | "departure"
    | "return"
    | "party"
    | "direct",
    string
  >
>;

export function problems(search: Search, options: Options): Problems {
  const errors: Problems = {};
  const validDate = (d: unknown) =>
    calendarDay(d) && d >= options.earliest_date && d <= options.latest_date;
  const supported = (code: string) =>
    options.airports.some((a) => a.code === code);
  if (!options.journeys.includes(search.journey))
    errors.journey = "Choose an available trip type.";
  if (!supported(search.origin))
    errors.origin = "Choose a departure airport from the list.";
  if (!supported(search.destination))
    errors.destination = "Choose an arrival airport from the list.";
  else if (search.origin === search.destination)
    errors.destination = "Choose a different arrival airport.";
  if (!validDate(search.departure_date))
    errors.departure = `Choose a departure from ${options.earliest_date} to ${options.latest_date}.`;
  if (search.journey === "round_trip") {
    if (!validDate(search.return_date))
      errors.return = `Choose a return date by ${options.latest_date}.`;
    else if (search.return_date! < search.departure_date)
      errors.return = "Your return can’t be before you leave.";
  }
  const { adults, children, infants } = search.passengers;
  if (
    ![adults, children, infants].every((n) => Number.isInteger(n) && n >= 0) ||
    adults < 1 ||
    infants > adults ||
    travellers(search.passengers) > options.max_travellers ||
    (children > 0 && !options.children) ||
    (infants > 0 && !options.infants)
  )
    errors.party = `Choose up to ${options.max_travellers} travellers, with an adult for each infant.`;
  else if (!options.cabins.includes(search.cabin))
    errors.party = "Choose an available cabin class.";
  if (search.direct_only && !options.direct_only)
    errors.direct = "Direct flight search is unavailable.";
  return errors;
}

export function matchesAirports(items: Airport[], query: string) {
  return matchPlaces(items, query);
}
