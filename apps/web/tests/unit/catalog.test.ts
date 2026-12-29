import { afterEach, describe, expect, it, vi } from "vitest";
import {
  apiQuery,
  filterQuery,
  durationLabel,
  formatPrice,
  referenceAmount,
  readFilters,
} from "../../features/catalog/model";
import { getPackage, listPackages } from "../../lib/api/catalog";

vi.mock("server-only", () => ({}));

const summary = {
  slug: "island-days-in-krabi",
  title: "Island days in Krabi",
  destination: {
    name: "Krabi",
    country: "Thailand",
    path: "/destinations/thailand/krabi",
  },
  duration_days: 5,
  style: "beach",
  stops: ["Ao Nang", "Railay"],
  photo: { key: "krabi", alt: "Sunset on Railay Beach in Krabi" },
  price: null,
  source: "sample",
};
const later = new Date(Date.now() + 86400000).toISOString();
const price = {
  amount_minor: 4500000,
  currency: "INR",
  basis: "per_person",
  valid_until: later,
  verified_at: new Date().toISOString(),
};

function respond(status: number, body: unknown) {
  const fetch = vi.fn(async () =>
    Response.json(body, { status, headers: { "Cache-Control": "no-store" } }),
  );
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

afterEach(() => vi.unstubAllGlobals());

describe("catalogue filters", () => {
  it("keeps only known, well-formed values", () => {
    expect(
      readFilters({
        country: "indonesia",
        style: "beach",
        length: "5-7",
        page: "2",
      }),
    ).toEqual({ country: "indonesia", style: "beach", length: "5-7", page: 2 });
    expect(
      readFilters({
        country: "../admin",
        style: ["beach", "city"],
        length: "forever",
        page: "0",
        redirect: "https://unsafe.invalid",
      }),
    ).toEqual({ country: "", style: "", length: "", page: 1 });
    expect(readFilters({ page: "85" }).page).toBe(1);
  });

  it("maps a length to bounded API days and pages to offsets", () => {
    const filters = readFilters({ length: "8-plus", page: "3" });
    expect(Object.fromEntries(apiQuery(filters))).toEqual({
      min_days: "8",
      limit: "12",
      offset: "24",
    });
    expect(
      Object.fromEntries(apiQuery(readFilters({ length: "1-4" }))),
    ).toMatchObject({ min_days: "1", max_days: "4" });
    expect(filterQuery(filters).toString()).toBe("length=8-plus&page=3");
    expect(filterQuery(readFilters({})).size).toBe(0);
  });

  it("shows nights from the stored day count", () => {
    expect(durationLabel(5)).toBe("5 days · 4 nights");
    expect(durationLabel(1)).toBe("1 day");
  });

  it("formats a verified price with its basis", () => {
    expect(formatPrice({ ...price, basis: "per_person" })).toBe(
      "₹45,000 per person",
    );
  });
});

describe("catalogue API reads", () => {
  it("requests a fixed path with validated parameters", async () => {
    const fetch = respond(200, {
      items: [{ ...summary, price }],
      total: 1,
      offset: 0,
      limit: 12,
    });
    const result = await listPackages(
      readFilters({ country: "thailand", style: "beach" }),
    );
    expect(result.state).toBe("ok");
    expect(result).toMatchObject({
      data: {
        items: [{ photos: [summary.photo], inclusions: [], categories: [] }],
      },
    });
    expect(fetch).toHaveBeenCalledOnce();
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(
      "http://127.0.0.1:8000/api/v1/packages?country=thailand&style=beach&limit=12&offset=0",
    );
    expect(init).toMatchObject({ cache: "no-store", redirect: "error" });
  });

  it("drops unknown photos and expired prices but rejects malformed items", async () => {
    respond(200, {
      items: [
        {
          ...summary,
          photo: { key: "https://unsafe.invalid/x.jpg", alt: "x" },
          price: { ...price, valid_until: "2020-01-01T00:00:00Z" },
        },
      ],
      total: 1,
      offset: 0,
      limit: 12,
    });
    const result = await listPackages(readFilters({}));
    expect(result).toMatchObject({
      state: "ok",
      data: {
        items: [{ photo: null, photos: [], inclusions: [], price: null }],
      },
    });
    for (const broken of [
      { ...summary, style: "desert" },
      { ...summary, slug: "../admin" },
      {
        ...summary,
        destination: { ...summary.destination, path: "https://unsafe.invalid" },
      },
      { ...summary, price: { ...price, currency: "rupees" } },
    ]) {
      respond(200, { items: [broken], total: 1, offset: 0, limit: 12 });
      expect((await listPackages(readFilters({}))).state).toBe("unavailable");
    }
  });

  it("never fetches an invalid slug and reports missing items", async () => {
    const fetch = respond(200, {});
    expect(await getPackage("Not A Slug")).toEqual({ state: "missing" });
    expect(await getPackage("a".repeat(65))).toEqual({ state: "missing" });
    expect(fetch).not.toHaveBeenCalled();
    respond(404, { code: "not_found" });
    expect(await getPackage("missing-trip")).toEqual({ state: "missing" });
    respond(503, null);
    expect(await getPackage("island-days-in-krabi")).toEqual({
      state: "unavailable",
    });
  });

  it("reads a package detail and checks it matches the request", async () => {
    const detail = {
      ...summary,
      overview: "Slow mornings by the shore.",
      itinerary: [
        { day: 1, title: "Ao Nang", description: null },
        { day: 3, title: "Railay", description: "Limestone cliffs" },
      ],
      photos: [summary.photo],
      inclusions: [],
      exclusions: [],
    };
    const fetch = respond(200, detail);
    const result = await getPackage("island-days-in-krabi");
    expect(result).toMatchObject({
      state: "ok",
      data: { itinerary: [{ day: 1 }, { day: 3 }] },
    });
    expect(fetch).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/api/v1/packages/island-days-in-krabi",
      expect.anything(),
    );
    respond(200, { ...detail, slug: "another-trip" });
    expect((await getPackage("island-days-in-krabi")).state).toBe(
      "unavailable",
    );
  });
});

it("formats a market comparison in Indian rupees per traveller", () => {
  expect(
    referenceAmount({
      amount_minor: 18483500,
      currency: "INR",
      basis: "per_person",
      duration_days: 8,
      checked_at: "2026-12-28",
      fx_date: null,
    }),
  ).toBe("₹1,84,835 / person");
});
