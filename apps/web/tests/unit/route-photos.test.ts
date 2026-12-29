import { describe, expect, it } from "vitest";
import { routeGallery, routePhotos } from "../../features/catalog/route-photos";
import { dayPhotos } from "../../features/catalog/day-photos";

describe("Package photography", () => {
  it("resolves distinct local images for each gallery and reserves the Taj Mahal for Agra routes", () => {
    const taj: string[] = [];
    for (const slug of Object.keys(routePhotos)) {
      const photos = routeGallery(slug)!;
      expect(photos.length).toBeGreaterThan(0);
      expect(new Set(photos.map((p) => p.key)).size).toEqual(photos.length);
      expect(photos.every((p) => p.alt.trim())).toBe(true);
      if (photos.some((p) => /taj mahal/i.test(p.alt))) taj.push(slug);
    }
    expect(taj.sort()).toEqual([
      "agra-fatehpur-draft",
      "golden-triangle-draft",
    ]);
    expect(routeGallery("unknown")).toBeUndefined();
  });
  it("keeps route covers unique across the catalogue and the six sample trips", () => {
    const covers = Object.values(routePhotos).map((photos) => photos[0]);
    const samples = [
      "krabi",
      "temple",
      "alpine",
      "jaipur",
      "dubai",
      "cappadocia",
    ];
    expect(new Set([...covers, ...samples]).size).toBe(
      covers.length + samples.length,
    );
  });
  it("uses the arrival city on transfer days and the landmark on visit days", () => {
    const days = [
      { day: 1, location: "Agra", title: "Delhi to Agra", description: null },
      {
        day: 2,
        location: "Agra",
        title: "Taj Mahal and Agra Fort",
        description: null,
      },
    ];
    expect(dayPhotos(days, routeGallery("golden-triangle-draft")!)).toEqual([
      "india-agra",
      "india",
    ]);
  });
});
