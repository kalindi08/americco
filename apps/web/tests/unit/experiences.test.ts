import { describe, expect, it } from "vitest";
import {
  experienceBySlug,
  experiences,
  packagesForExperience,
} from "../../features/experiences/catalog";
import type { PackageSummary } from "../../features/catalog/model";

const krabi: PackageSummary = {
  slug: "island-days-in-krabi",
  title: "Island days in Krabi",
  destination: {
    name: "Krabi",
    country: "Thailand",
    path: "/destinations/thailand/krabi",
  },
  duration_days: 5,
  style: "beach",
  stops: ["Ao Nang"],
  photo: null,
  photos: [],
  inclusions: [],
  price: null,
  source: "sample",
  categories: ["international"],
  featured: true,
};

describe("experience matching", () => {
  it("lists the twelve owner experiences without invented counts", () => {
    expect(experiences).toHaveLength(12);
    expect(experienceBySlug("family")?.interest).toBeUndefined();
  });

  it("matches beach packages by style and leaves family empty", () => {
    const beach = experienceBySlug("beach");
    const family = experienceBySlug("family");
    expect(beach && packagesForExperience([krabi], beach)).toEqual([krabi]);
    expect(family && packagesForExperience([krabi], family)).toEqual([]);
  });

  it("matches honeymoon packages only through published destination interests", () => {
    const honeymoon = experienceBySlug("honeymoon");
    expect(
      honeymoon && packagesForExperience([krabi], honeymoon, new Set()),
    ).toEqual([]);
    expect(
      honeymoon &&
        packagesForExperience([krabi], honeymoon, new Set(["thailand"])),
    ).toEqual([krabi]);
  });
});
