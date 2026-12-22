import "server-only";
import {
  cabinNames,
  calendarDay,
  journeyNames,
  type Airport,
  type LegSummary,
  type Options,
  type Preview,
  type Search,
} from "../../features/flights/search";
import { localApi } from "./client";

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
function code(value: unknown): value is string {
  return typeof value === "string" && /^[A-Z]{3}$/.test(value);
}
function text(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= 100;
}
function choices<T extends string>(
  values: unknown,
  labels: Record<T, string>,
): values is T[] {
  return (
    Array.isArray(values) &&
    values.length > 0 &&
    new Set(values).size === values.length &&
    values.every(
      (value) => typeof value === "string" && Object.hasOwn(labels, value),
    )
  );
}

const airportPage = 100;
const airportLimit = 200;

// The complete, small reference set stays in the page. No raw typing goes into a URL.
function airportList(pages: unknown[]): Airport[] | null {
  const items: unknown[] = [];
  let total = 0;
  for (const [index, page] of pages.entries()) {
    if (
      !record(page) ||
      !Array.isArray(page.items) ||
      page.offset !== index * airportPage ||
      typeof page.total !== "number" ||
      (index > 0 && page.total !== total)
    )
      return null;
    total = page.total;
    items.push(...page.items);
  }
  if (total !== items.length || total < 2 || total > airportLimit) return null;
  const airports: Airport[] = [];
  for (const item of items) {
    if (
      !record(item) ||
      !code(item.code) ||
      !text(item.name) ||
      !text(item.city) ||
      !(item.state === null || text(item.state)) ||
      !text(item.country) ||
      !text(item.timezone) ||
      airports.some((a) => a.code === item.code)
    )
      return null;
    airports.push({
      code: item.code,
      name: item.name,
      city: item.city,
      state: item.state,
      country: item.country,
      timezone: item.timezone,
    });
  }
  return airports;
}

export async function flightOptions(): Promise<Options | "disabled" | null> {
  const { data } = await localApi("/api/v1/flights/capabilities");
  if (!record(data)) return null;
  if (data.source === "disabled") return "disabled";
  if (
    data.source !== "development_mock" ||
    data.live_inventory !== false ||
    data.handoff !== false ||
    data.revalidation !== false ||
    data.nearby_airports !== false ||
    !choices(data.journeys, journeyNames) ||
    !choices(data.cabins, cabinNames) ||
    typeof data.max_travellers !== "number" ||
    !Number.isInteger(data.max_travellers) ||
    data.max_travellers < 1 ||
    data.max_travellers > 9 ||
    typeof data.direct_only !== "boolean" ||
    typeof data.children !== "boolean" ||
    typeof data.infants !== "boolean" ||
    !calendarDay(data.earliest_date) ||
    !calendarDay(data.latest_date) ||
    data.earliest_date > data.latest_date
  )
    return null;
  const page = async (offset: number) =>
    (
      await localApi("/api/v1/airports/search", undefined, {
        query: new URLSearchParams({
          limit: String(airportPage),
          ...(offset ? { offset: String(offset) } : {}),
        }),
      })
    ).data;
  const first = await page(0);
  const more =
    record(first) &&
    typeof first.total === "number" &&
    first.total > airportPage &&
    first.total <= airportLimit;
  const airports = airportList(
    more ? [first, await page(airportPage)] : [first],
  );
  if (!airports) return null;
  return {
    airports,
    journeys: data.journeys,
    cabins: data.cabins,
    max_travellers: data.max_travellers,
    children: data.children,
    infants: data.infants,
    direct_only: data.direct_only,
    earliest_date: data.earliest_date,
    latest_date: data.latest_date,
  };
}

// Server actions are public inputs. Project only supported primitive fields into the POST.
function criteria(value: unknown): Search | null {
  if (!record(value) || !record(value.passengers)) return null;
  const {
    origin,
    destination,
    journey,
    cabin,
    departure_date,
    return_date,
    direct_only,
  } = value;
  const { adults, children, infants } = value.passengers;
  if (
    !code(origin) ||
    !code(destination) ||
    typeof journey !== "string" ||
    !Object.hasOwn(journeyNames, journey) ||
    typeof cabin !== "string" ||
    !Object.hasOwn(cabinNames, cabin) ||
    typeof direct_only !== "boolean" ||
    !calendarDay(departure_date) ||
    (journey === "round_trip"
      ? !calendarDay(return_date)
      : return_date != null) ||
    ![adults, children, infants].every(Number.isSafeInteger)
  )
    return null;
  return {
    origin,
    destination,
    departure_date,
    direct_only,
    journey: journey as Search["journey"],
    cabin: cabin as Search["cabin"],
    return_date: (return_date ?? null) as string | null,
    passengers: { adults, children, infants } as Search["passengers"],
  };
}

function instant(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/.test(
      value,
    ) &&
    Number.isFinite(Date.parse(value))
  );
}

function readLeg(
  value: unknown,
  from: string,
  to: string,
  date: string,
  direct: boolean,
): LegSummary | null {
  if (
    !record(value) ||
    !Array.isArray(value.segments) ||
    value.segments.length < 1 ||
    value.segments.length > 4 ||
    (direct && value.segments.length !== 1) ||
    value.self_transfer !== false ||
    typeof value.duration_minutes !== "number" ||
    !Number.isSafeInteger(value.duration_minutes) ||
    value.duration_minutes <= 0
  )
    return null;
  const connections: string[] = [];
  let origin = from;
  let departure = "";
  let arrival = "";
  for (const segment of value.segments) {
    if (
      !record(segment) ||
      !record(segment.origin) ||
      !record(segment.destination) ||
      segment.origin.code !== origin ||
      !code(segment.destination.code) ||
      !instant(segment.departure) ||
      !instant(segment.arrival) ||
      Date.parse(segment.departure) >= Date.parse(segment.arrival) ||
      (arrival && Date.parse(segment.departure) <= Date.parse(arrival))
    )
      return null;
    if (arrival) connections.push(origin);
    departure ||= segment.departure;
    arrival = segment.arrival;
    origin = segment.destination.code;
  }
  if (
    origin !== to ||
    departure.slice(0, 10) !== date ||
    (Date.parse(arrival) - Date.parse(departure)) / 60000 !==
      value.duration_minutes
  )
    return null;
  return {
    departure,
    arrival,
    connections,
    duration_minutes: value.duration_minutes,
  };
}

export async function flightPreview(input: unknown): Promise<Preview> {
  const search = criteria(input);
  if (!search) return { state: "invalid" };
  const { status, data } = await localApi(
    "/api/v1/flights/preview",
    JSON.stringify(search),
  );
  if (status === 403) return { state: "disabled" };
  if (status === 422) return { state: "invalid" };
  if (status === 408) return { state: "timeout" };
  if (status === 429) return { state: "limited" };
  if (!record(data) || data.source !== "development_mock")
    return { state: "unavailable" };
  const { offer } = data;
  if (offer === null) return { state: "empty" };
  if (
    !record(offer) ||
    offer.source !== "development_mock" ||
    offer.price_status !== "synthetic" ||
    offer.price_basis !== "party_total" ||
    offer.currency !== "INR" ||
    offer.cabin !== search.cabin ||
    typeof offer.price_minor !== "number" ||
    !Number.isSafeInteger(offer.price_minor) ||
    offer.price_minor <= 0 ||
    !instant(offer.quoted_at) ||
    !instant(offer.expires_at) ||
    Date.parse(offer.quoted_at) >= Date.parse(offer.expires_at)
  )
    return { state: "unavailable" };
  if (Date.parse(offer.expires_at) <= Date.now()) return { state: "expired" };
  const { origin, destination, departure_date, return_date, direct_only } =
    search;
  const outbound = readLeg(
    offer.outbound,
    origin,
    destination,
    departure_date,
    direct_only,
  );
  const inbound = return_date
    ? readLeg(offer.inbound, destination, origin, return_date, direct_only)
    : null;
  if (
    !outbound ||
    (return_date ? !inbound : offer.inbound !== null) ||
    (inbound && Date.parse(inbound.departure) <= Date.parse(outbound.arrival))
  )
    return { state: "unavailable" };
  return {
    state: "sample",
    sample: {
      outbound,
      inbound,
      price_minor: offer.price_minor,
      expires_at: offer.expires_at,
    },
  };
}
