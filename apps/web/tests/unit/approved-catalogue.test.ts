import { afterEach, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { localCatalogue } from "../../lib/api/local-catalogue";
import { listPackages, getPackage } from "../../lib/api/catalog";
import { readFilters } from "../../features/catalog/model";

vi.mock("server-only", () => ({}));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("never exposes a private workstation export in production", async () => {
  vi.stubEnv("APP_ENV", "production");
  vi.stubEnv("AMERICCO_LOCAL_CATALOGUE", "content/approved-catalogue.json");
  vi.stubEnv("AMERICCO_CATALOGUE", "");
  expect(await localCatalogue()).toBeNull();
});

it("publishes only the release copy, with display prices and owner itineraries", async () => {
  vi.stubEnv("APP_ENV", "production");
  vi.stubEnv("AMERICCO_CATALOGUE", "approved");
  vi.stubEnv("AMERICCO_LOCAL_CATALOGUE", "not-a-release.json");
  const release = await localCatalogue();
  expect(release?.rows).toHaveLength(200);
  expect(Object.keys(release!.samples)).toHaveLength(6);
  const text = readFileSync("content/approved-catalogue.json", "utf8");
  expect(text).not.toMatch(
    /https?:\/\/|@|market_observations|internal_notes|supplier_name|approval_status/,
  );
  for (const { summary, detail } of release!.rows) {
    expect(summary.price).toBeNull();
    expect(summary.indication?.currency).toBe("INR");
    expect(detail.itinerary.length).toBe(summary.duration_days);
  }
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json({ items: [], total: 0, offset: 0, limit: 24 }),
    ),
  );
  const list = await listPackages(readFilters({}));
  expect(list).toMatchObject({ state: "ok", data: { total: 203 } });
  for (const slug of [
    "baitul-muqaddas-ziyarat",
    "holy-land-pilgrimage",
    "holy-land-with-petra",
  ]) {
    expect(await getPackage(slug)).toMatchObject({
      state: "ok",
      data: {
        slug,
        source: "owner",
        price: null,
        groupTour: { adultINR: expect.any(Number) },
      },
    });
  }
});
