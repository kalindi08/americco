import { selectLocalPackages } from "../../features/catalog/local-selection";
import { describe, expect, it } from "vitest";
import {
  collectionHref,
  packagesForCollection,
  readCollectionFilters,
} from "../../features/catalog/collections";
import type { PackageSummary } from "../../features/catalog/model";

const sample = (
  slug: string,
  categories: PackageSummary["categories"],
  featured = false,
): PackageSummary => ({
  slug,
  title: slug,
  destination: {
    name: "Place",
    country: "Country",
    path: "/destinations/india",
  },
  duration_days: 5,
  style: "culture",
  stops: ["Place"],
  photo: null,
  photos: [],
  inclusions: [],
  price: null,
  source: "sample",
  categories,
  featured,
});

describe("package collections", () => {
  it("keeps one package in every matching collection", () => {
    const items = [
      sample("holy-land", ["israel", "international", "pilgrimage"], true),
      sample("rajasthan-in-colour", ["india"], true),
    ];
    expect(
      packagesForCollection(items, "israel").map((item) => item.slug),
    ).toEqual(["holy-land"]);
    expect(
      packagesForCollection(items, "pilgrimage").map((item) => item.slug),
    ).toEqual(["holy-land"]);
    expect(
      packagesForCollection(items, "india").map((item) => item.slug),
    ).toEqual(["rajasthan-in-colour"]);
    expect(packagesForCollection(items, "trending")).toHaveLength(2);
  });

  it("drops unsafe listing filters and persists the rest in the URL", () => {
    expect(
      readCollectionFilters("india", {
        q: "  Jaipur  ",
        country: "india",
        style: "culture",
        length: "5-7",
        sort: "title",
        page: "2",
        redirect: "https://unsafe.invalid",
      }),
    ).toMatchObject({
      q: "Jaipur",
      country: "india",
      style: "culture",
      length: "5-7",
      sort: "title",
      page: 2,
      category: "india",
    });
    expect(
      readCollectionFilters("israel", {
        q: "<script>",
        country: "../admin",
        style: "desert",
        sort: "popular",
        page: "0",
      }),
    ).toMatchObject({
      q: "<script>",
      country: "",
      style: "",
      sort: "rank",
      page: 1,
      category: "israel",
    });
    expect(
      collectionHref(
        readCollectionFilters("trending", { q: "Bali", sort: "duration" }),
      ),
    ).toBe("/packages/trending?q=Bali&sort=duration");
  });
});

describe("local itinerary preview", () => {
  const trips = Array.from({ length: 25 }, (_, i) => ({
    ...sample("trip-" + i, ["india"]),
    title: i === 0 ? "Jaipur at dawn" : "Delhi stay",
    duration_days: i + 1,
    indication: {
      amount_minor: 12000,
      basis: "per_person" as const,
      currency: "INR" as const,
      fx_date: null,
      duration_days: 3,
      checked_at: "2026-12-27",
    },
  }));
  const base = readCollectionFilters("india", {});
  it("keeps every itinerary reachable across pages", () => {
    const all = [1, 2, 3].flatMap(
      (page) => selectLocalPackages(trips, { ...base, page }).items,
    );
    expect(all).toEqual(trips);
    expect(
      selectLocalPackages(trips, { ...base, country: "israel" }).total,
    ).toBe(0);
  });
  it("matches search and duration without treating comparisons as sale fares", () => {
    const result = selectLocalPackages(trips, {
      ...base,
      q: "JAIPUR",
      length: "1-4",
    });
    expect(result.items).toEqual([trips[0]]);
    expect(result.priced).toBe(false);
    expect(selectLocalPackages(trips, { ...base, minPrice: 1 }).total).toBe(0);
    expect(selectLocalPackages(trips, { ...base, length: "5-7" }).total).toBe(
      3,
    );
  });
});
