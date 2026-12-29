import { flightEnquiry } from "../enquiry/model";
import { check, localToday, type Trip } from "../home/flights";
import { initialSearch, problems, type Options, type Search } from "./search";

// Next client navigation only. Never put dates, passenger details or the route in persistent storage.
let pending: { criteria: Search; expires: number } | undefined;

export function transferPlan(trip: Trip) {
  pending = undefined;
  if (trip.kind === "multi" || Object.keys(check(trip, localToday())).length)
    return;
  const { legs, passengers, cabin, return_date } = flightEnquiry(trip);
  pending = {
    criteria: {
      ...legs[0]!,
      journey: trip.kind === "oneway" ? "one_way" : "round_trip",
      return_date,
      passengers,
      cabin,
      direct_only: !!trip.directOnly,
    },
    expires: Date.now() + 30000,
  };
}
export function readPlan(options: Options, to?: string) {
  const fallback = initialSearch(options, to);
  if (to || !pending || pending.expires < Date.now()) return fallback;
  const { criteria } = pending;
  const errors = problems(criteria, options);
  if (!Object.keys(errors).length) return criteria;
  return {
    ...fallback,
    direct_only: options.direct_only && criteria.direct_only,
  };
}
export function clearPlan() {
  pending = undefined;
}
