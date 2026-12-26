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
