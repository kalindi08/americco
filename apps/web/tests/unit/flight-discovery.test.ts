import { afterEach, describe, expect, it, vi } from "vitest";
import {
  calendarDay,
  initialSearch,
  matchesAirports,
  problems,
  type Options,
  type Search,
} from "../../features/flights/search";
import { flightOptions, flightPreview } from "../../lib/api/flights";

vi.mock("server-only", () => ({}));

const airports = [
  {
    code: "NAG",
    city: "Nagpur",
    name: "Ambedkar",
    state: "Maharashtra",
    country: "India",
    timezone: "Asia/Kolkata",
  },
  {
    code: "SGN",
    city: "Ho Chi Minh City",
    name: "Tan Son Nhat",
    state: null,
    country: "Vietnam",
    timezone: "Asia/Ho_Chi_Minh",
  },
];
const options: Options = {
  airports,
  journeys: ["one_way", "round_trip"],
  cabins: ["economy", "business"],
  children: true,
  infants: true,
  max_travellers: 9,
  direct_only: true,
  earliest_date: "2028-02-20",
  latest_date: "2029-02-19",
};
const capabilities = {
  ...options,
  source: "development_mock",
  live_inventory: false,
  revalidation: false,
  handoff: false,
  nearby_airports: false,
};
const search = initialSearch(options);
const oneWay: Search = { ...search, journey: "one_way", return_date: null };
const segment = {
  origin: airports[0],
  destination: airports[1],
  departure: `${search.departure_date}T08:00:00+05:30`,
  arrival: `${search.departure_date}T14:30:00+07:00`,
};
const example = {
  source: "development_mock",
  price_status: "synthetic",
  price_basis: "party_total",
  currency: "INR",
  price_minor: 500000,
  cabin: "economy",
  quoted_at: new Date().toISOString(),
  expires_at: new Date(Date.now() + 300000).toISOString(),
  outbound: {
    segments: [segment],
    self_transfer: false,
    duration_minutes: 300,
  },
  inbound: null,
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("WEB-05 form", () => {
  it("uses the supported window and resolves IATA, city and airport name", () => {
    expect(search).toMatchObject({
      origin: "NAG",
      destination: "SGN",
      journey: "round_trip",
      departure_date: "2028-03-12",
      return_date: "2028-03-18",
    });
    expect(problems(search, options)).toEqual({});
    expect(problems(oneWay, options)).toEqual({});
    expect(calendarDay("2028-02-29")).toBe(true);
    expect(calendarDay("2027-02-29")).toBe(false);
    expect(matchesAirports(airports, " nag ")).toEqual([airports[0]]);
    expect(matchesAirports(airports, "ho chi")).toEqual([airports[1]]);
    expect(matchesAirports(airports, "Tân Sơn")).toEqual([airports[1]]);
    expect(matchesAirports(airports, "unknown")).toEqual([]);
    expect(matchesAirports(airports, "maharashtra")).toEqual([airports[0]]);
    expect(matchesAirports(airports, "Vietnam")).toEqual([airports[1]]);
    expect(matchesAirports(airports, "  ")).toEqual([]);
  });
  it("pre-fills a destination from a destination page only when it is offered", () => {
    expect(initialSearch(options, "SGN")).toMatchObject({
      origin: "NAG",
      destination: "SGN",
    });
    expect(initialSearch(options, "NAG")).toMatchObject({
      origin: "SGN",
      destination: "NAG",
    });
    expect(initialSearch(options, "XXX")).toMatchObject({
      origin: "NAG",
      destination: "SGN",
    });
  });
  it("loads every reference airport in one bounded request", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(Response.json(capabilities))
      .mockResolvedValueOnce(
        Response.json({ items: airports, offset: 0, total: 2 }),
      );
    vi.stubGlobal("fetch", fetch);
    await flightOptions();
    expect(String(fetch.mock.calls[1]?.[0])).toMatch(
      /\/api\/v1\/airports\/search\?limit=100$/,
    );
  });
  it("reads a second bounded page when the reference set passes 100", async () => {
    const many = Array.from({ length: 126 }, (_, index) => ({
      ...airports[0],
      code: `A${String.fromCharCode(65 + Math.floor(index / 26))}${String.fromCharCode(65 + (index % 26))}`,
    }));
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(Response.json(capabilities))
      .mockResolvedValueOnce(
        Response.json({ items: many.slice(0, 100), offset: 0, total: 126 }),
      )
      .mockResolvedValueOnce(
        Response.json({ items: many.slice(100), offset: 100, total: 126 }),
      );
    vi.stubGlobal("fetch", fetch);
    const result = await flightOptions();
    expect(result).toMatchObject({ airports: { length: 126 } });
    expect(String(fetch.mock.calls[2]?.[0])).toMatch(
      /\/api\/v1\/airports\/search\?limit=100&offset=100$/,
    );
    fetch.mockClear();
    fetch
      .mockResolvedValueOnce(Response.json(capabilities))
      .mockResolvedValueOnce(
        Response.json({ items: many.slice(0, 100), offset: 0, total: 126 }),
      )
      .mockResolvedValueOnce(
        Response.json({ items: many.slice(100), offset: 100, total: 127 }),
      );
    expect(await flightOptions()).toBeNull();
  });
  it.each([
    [{ origin: "XXX" }, "origin"],
    [{ destination: "NAG" }, "destination"],
    [{ destination: "" }, "destination"],
    [{ departure_date: "2028-02-19" }, "departure"],
    [{ departure_date: "2028-02-30" }, "departure"],
    [{ return_date: "2028-03-11" }, "return"],
    [{ return_date: "2029-02-20" }, "return"],
    [{ return_date: null }, "return"],
    [{ cabin: "first" }, "party"],
    [{ passengers: { adults: 1, children: 8, infants: 1 } }, "party"],
    [{ passengers: { adults: 1, children: 1, infants: 2 } }, "party"],
    [{ passengers: { adults: 0, children: 1, infants: 0 } }, "party"],
    [{ passengers: { adults: 1, children: 0.5, infants: 0 } }, "party"],
  ] as const)("marks invalid input %o on %s", (values, id) => {
    expect(problems({ ...search, ...values }, options)).toHaveProperty(id);
  });
  it("enforces narrower capabilities", () => {
    const limited: Options = {
      ...options,
      journeys: ["one_way"],
      children: false,
      infants: false,
      direct_only: false,
    };
    expect(initialSearch(limited).journey).toBe("one_way");
    expect(
      Object.keys(
        problems(
          {
            ...search,
            passengers: { adults: 1, children: 1, infants: 0 },
            direct_only: true,
          },
          limited,
        ),
      ),
    ).toEqual(["journey", "party", "direct"]);
  });
});

describe("WEB-05 server-only adapter", () => {
  it("accepts only a complete reference page and a mock with no live capabilities", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(Response.json(capabilities))
      .mockResolvedValueOnce(
        Response.json({ items: airports, offset: 0, total: 2 }),
      )
      .mockResolvedValueOnce(Response.json({ ...capabilities, handoff: true }))
      .mockResolvedValueOnce(Response.json({ ...capabilities, source: "live" }))
      .mockResolvedValueOnce(
        Response.json({ ...capabilities, cabins: ["suite"] }),
      )
      .mockResolvedValueOnce(Response.json({ source: "disabled" }))
      .mockResolvedValueOnce(Response.json(capabilities))
      .mockResolvedValueOnce(
        Response.json({ items: airports, offset: 0, total: 3 }),
      );
    vi.stubGlobal("fetch", fetch);
    expect(await flightOptions()).toEqual(options);
    expect(await flightOptions()).toBeNull();
    expect(await flightOptions()).toBeNull();
    expect(await flightOptions()).toBeNull();
    expect(await flightOptions()).toBe("disabled");
    expect(await flightOptions()).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(8);
  });
  it("never sends raw extra fields or follows redirects; returns only the display projection", async () => {
    vi.stubEnv("API_BASE_URL", "http://api:8000");
    const fetch = vi.fn().mockResolvedValue(
      Response.json({
        source: "development_mock",
        offer: { ...example, provider_reference: "private-marker" },
      }),
    );
    vi.stubGlobal("fetch", fetch);
    const preview = await flightPreview({
      ...oneWay,
      redirect: "https://unapproved.invalid",
      passengers: { ...oneWay.passengers, name: "private-marker" },
    });
    expect(fetch).toHaveBeenCalledWith(
      "http://api:8000/api/v1/flights/preview",
      expect.objectContaining({
        method: "POST",
        cache: "no-store",
        redirect: "error",
        signal: expect.any(AbortSignal),
      }),
    );
    expect(JSON.parse(fetch.mock.calls[0]?.[1].body)).toEqual(oneWay);
    expect(preview).toMatchObject({
      state: "sample",
      sample: { price_minor: 500000, outbound: { duration_minutes: 300 } },
    });
    expect(JSON.stringify(preview)).not.toContain("private-marker");
  });
  it("does not forward malformed action values or use unapproved origins", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    expect(await flightPreview(null)).toEqual({ state: "invalid" });
    expect(
      await flightPreview({ ...oneWay, origin: "private-marker" }),
    ).toEqual({ state: "invalid" });
    expect(
      await flightPreview({ ...oneWay, return_date: search.return_date }),
    ).toEqual({ state: "invalid" });
    vi.stubEnv("API_BASE_URL", "https://unapproved.invalid");
    expect(await flightPreview(oneWay)).toEqual({ state: "unavailable" });
    expect(fetch).not.toHaveBeenCalled();
  });
  it.each([
    [403, "disabled"],
    [408, "timeout"],
    [422, "invalid"],
    [429, "limited"],
    [503, "unavailable"],
  ])("projects HTTP %s into safe feedback", async (status, state) => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          Response.json({ message: "private-marker" }, { status }),
        ),
    );
    expect(await flightPreview(oneWay)).toEqual({ state });
  });
  it("does not present stale or missing data as a current offer", async () => {
    const expired = {
      ...example,
      quoted_at: "2000-01-01T00:00:00Z",
      expires_at: "2000-01-01T00:05:00Z",
    };
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({ source: "development_mock", offer: expired }),
      )
      .mockResolvedValueOnce(
        Response.json({ source: "development_mock", offer: null }),
      )
      .mockRejectedValueOnce(new Error("private-marker"));
    vi.stubGlobal("fetch", fetch);
    expect(await flightPreview(oneWay)).toEqual({ state: "expired" });
    expect(await flightPreview(oneWay)).toEqual({ state: "empty" });
    expect(await flightPreview(oneWay)).toEqual({ state: "unavailable" });
  });
  it.each([
    { source: "live" },
    { price_status: "confirmed" },
    { price_minor: 0.45 },
    { price_basis: "per_person" },
    { currency: "USD" },
    { cabin: "business" },
    { outbound: { ...example.outbound, self_transfer: true } },
    {
      outbound: {
        ...example.outbound,
        segments: [{ ...segment, destination: airports[0] }],
      },
    },
    { outbound: { ...example.outbound, duration_minutes: 400 } },
    { outbound: { ...example.outbound, segments: [] } },
    { inbound: example.outbound },
  ])("fails closed on inconsistent offer %o", async (fields) => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json({
          source: "development_mock",
          offer: { ...example, ...fields },
        }),
      ),
    );
    expect(await flightPreview(oneWay)).toEqual({ state: "unavailable" });
  });
});
