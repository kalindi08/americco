import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cardSummary,
  countrySummary,
  directoryApiQuery,
  directoryHref,
  flightHref,
  readDirectory,
} from "../../features/destinations/model";
import {
  customizeCountries,
  getCity,
  getCountry,
  listCountries,
  listOffices,
} from "../../lib/api/destinations";

vi.mock("server-only", () => ({}));

const card = {
  kind: "country",
  slug: "thailand",
  name: "Thailand",
  path: "/destinations/thailand",
  context: "South-East Asia",
  summary: "Islands, temples and street food.",
  photo: null,
  categories: ["beach"],
  review: true,
};
const now = new Date().toISOString();
const country = {
  slug: "thailand",
  name: "Thailand",
  path: "/destinations/thailand",
  summary: "Islands, temples and street food.",
  introduction: null,
  review: true,
  photo: null,
  gallery: [],
  categories: [],
  guides: [],
  faqs: [],
  sources: [],
  seo_title: null,
  seo_description: null,
  published_at: null,
  last_verified_at: null,
  updated_at: now,
  iso2: "TH",
  continent: { slug: "asia", name: "Asia", path: "/destinations/region/asia" },
  region: null,
  facts: {
    capital: "Bangkok",
    currencies: ["THB"],
    languages: ["Thai"],
    time_zones: ["Asia/Bangkok"],
  },
  airports: [
    {
      iata: "BKK",
      name: "Suvarnabhumi Airport",
      city: "Bangkok",
      flights: true,
    },
  ],
  cities: [],
  attractions: [],
  itineraries: [],
  related: [],
  offices: [],
  packages: [],
};

function respond(status: number, body: unknown) {
  const fetch = vi.fn(async () =>
    Response.json(body, { status, headers: { "Cache-Control": "no-store" } }),
  );
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

afterEach(() => vi.unstubAllGlobals());

describe("destination directory filters", () => {
  it("keeps well-formed values and drops the rest", () => {
    expect(
      readDirectory({
        q: " Krabi ",
        continent: "asia",
        region: "south-east-asia",
        interest: "beach",
        page: "2",
      }),
    ).toEqual({
      q: "Krabi",
      continent: "asia",
      region: "south-east-asia",
      interest: "beach",
      page: 2,
    });
    expect(
      readDirectory({
        q: "<script>",
        continent: "../admin",
        interest: ["beach", "city"],
        page: "43",
      }),
    ).toEqual({ q: "", continent: "", region: "", interest: "", page: 1 });
  });

  it("maps interests to API categories and pages to offsets", () => {
    const filters = readDirectory({ interest: "beach", page: "3" });
    expect(Object.fromEntries(directoryApiQuery(filters))).toEqual({
      category: "beach",
      limit: "24",
      offset: "48",
    });
    expect(directoryHref(filters)).toBe("/destinations?interest=beach&page=3");
    expect(directoryHref(readDirectory({}))).toBe("/destinations");
    expect(flightHref("BKK")).toBe("/flights?to=BKK");
  });
});

describe("destination API reads", () => {
  it("keeps valid destination choices when a later directory page fails", async () => {
    const fetch = respond(429, {});
    fetch.mockResolvedValueOnce(
      Response.json({ items: [card], total: 25, offset: 0, limit: 24 }),
    );
    expect(await customizeCountries()).toMatchObject({
      state: "ok",
      partial: true,
      data: [card],
    });
  });
  it("uses available holiday countries when the directory is rate limited", async () => {
    const fetch = respond(200, {
      items: [card],
      total: 1,
      offset: 0,
      limit: 24,
    });
    fetch.mockResolvedValueOnce(Response.json({}, { status: 429 }));
    expect(await customizeCountries()).toMatchObject({
      state: "ok",
      partial: true,
      data: [card],
    });
  });
  it("requests countries with validated parameters", async () => {
    const fetch = respond(200, {
      items: [card],
      total: 1,
      offset: 0,
      limit: 24,
    });
    const result = await listCountries(readDirectory({ q: "thai" }));
    expect(result).toMatchObject({ state: "ok", data: { items: [card] } });
    const [url] = fetch.mock.calls[0] as unknown as [string];
    expect(url).toBe(
      "http://127.0.0.1:8000/api/v1/destinations/countries?q=thai&limit=24&offset=0",
    );
  });

  it("rejects cards that link off the site", async () => {
    for (const path of [
      "https://unsafe.invalid",
      "/holidays/x",
      "/destinations/a/b/c/d",
    ]) {
      respond(200, {
        items: [{ ...card, path }],
        total: 1,
        offset: 0,
        limit: 24,
      });
      expect((await listCountries(readDirectory({}))).state).toBe(
        "unavailable",
      );
    }
  });

  it("reads a country and checks it matches the request", async () => {
    const fetch = respond(200, country);
    expect(await getCountry("thailand")).toMatchObject({
      state: "ok",
      data: { iso2: "TH", airports: [{ iata: "BKK", flights: true }] },
    });
    expect(fetch).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/api/v1/destinations/countries/thailand",
      expect.anything(),
    );
    respond(200, { ...country, slug: "laos", path: "/destinations/laos" });
    expect((await getCountry("thailand")).state).toBe("unavailable");
    respond(200, {
      ...country,
      airports: [{ ...country.airports[0], iata: "bkk" }],
    });
    expect((await getCountry("thailand")).state).toBe("unavailable");
  });

  it("keeps photo roles and credits", async () => {
    const hero = {
      key: "india",
      alt: "The Taj Mahal",
      role: "hero",
      caption: null,
      creator: "Yann",
      licence: "CC BY-SA 4.0",
      source:
        "https://commons.wikimedia.org/wiki/Special:Redirect/page/11293223",
      focal_x: 50,
      focal_y: 50,
    };
    respond(200, { ...country, gallery: [hero] });
    expect(await getCountry("thailand")).toMatchObject({
      state: "ok",
      data: { gallery: [{ key: "india", role: "hero", creator: "Yann" }] },
    });
    respond(200, { ...country, gallery: [{ ...hero, role: "cover" }] });
    expect((await getCountry("thailand")).state).toBe("unavailable");
  });

  it("never fetches invalid slugs and reports missing places", async () => {
    const fetch = respond(200, {});
    expect(await getCountry("Not A Slug")).toEqual({ state: "missing" });
    expect(await getCity("thailand", "../krabi")).toEqual({ state: "missing" });
    expect(fetch).not.toHaveBeenCalled();
    respond(404, { code: "not_found" });
    expect(await getCity("thailand", "atlantis")).toEqual({ state: "missing" });
  });

  it("accepts only FastMyTrip offices", async () => {
    const office = {
      operator: "FastMyTrip",
      country: "Kenya",
      iso2: "KE",
      path: null,
      city: null,
      name: null,
      address: null,
      phone: null,
      email: null,
      hours: null,
      languages: [],
      contact_verified_at: null,
      last_verified_at: now,
    };
    respond(200, [office]);
    expect(await listOffices()).toMatchObject({
      state: "ok",
      data: [{ iso2: "KE" }],
    });
    respond(200, [{ ...office, operator: "Americco" }]);
    expect((await listOffices()).state).toBe("unavailable");
  });
});

describe("draft destination summaries", () => {
  it("replaces the insert-only ISO placeholder with sourced facts", () => {
    expect(
      cardSummary({
        name: "Ghana",
        context: "Africa",
        summary:
          "ISO reference facts for Ghana. Editorial overview, cities and photography still need review.",
      }),
    ).toBe("Ghana is in Africa. Travel notes remain in draft.");
    expect(
      cardSummary({
        name: "Armenia",
        context: "Middle East",
        summary:
          "ISO reference facts for Armenia. Editorial overview, cities and photography still need review.",
      }),
    ).toBe("Armenia is in the Middle East. Travel notes remain in draft.");
    expect(
      countrySummary({
        ...country,
        name: "Ghana",
        slug: "ghana",
        path: "/destinations/ghana",
        iso2: "GH",
        continent: {
          slug: "africa",
          name: "Africa",
          path: "/destinations/region/africa",
        },
        summary:
          "ISO reference facts for Ghana. Editorial overview, cities and photography still need review.",
        facts: {
          capital: "Accra",
          currencies: ["GHS"],
          languages: ["English"],
          time_zones: ["Africa/Accra"],
        },
      } as typeof country),
    ).toBe(
      "Ghana is in Africa. The capital is Accra. Listed language: English. Currency code: GHS. Travel notes remain in draft.",
    );
    expect(cardSummary(card)).toBe(card.summary);
  });
});
