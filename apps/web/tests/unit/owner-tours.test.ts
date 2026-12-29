import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { ownerTours } from "../../features/catalog/owner-tours";
import { selectLocalPackages } from "../../features/catalog/local-selection";
import { dayPhotos } from "../../features/catalog/day-photos";

vi.mock("server-only", () => ({}));

describe("Americco pilgrimage brochures", () => {
  it.each([
    ["baitul-muqaddas-ziyarat", 10, 155350, 125350],
    ["holy-land-pilgrimage", 10, 155350, 125350],
    ["holy-land-with-petra", 11, 165350, 135350],
  ] as const)(
    "keeps the route, fare basis and PDF for %s",
    (slug, total, adultINR, childINR) => {
      const { summary, detail } = ownerTours.find(
        (row) => row.summary.slug === slug,
      )!;
      expect(summary).toMatchObject({
        duration_days: total,
        source: "owner",
        price: null,
        groupTour: { adultINR, childINR },
      });
      expect(summary.indication).toBeUndefined();
      expect(detail.duration_nights).toBe(total - 1);
      expect(detail.itinerary.map((day) => day.day)).toEqual(
        Array.from({ length: total }, (_, i) => i + 1),
      );
      expect(detail.itinerary[0]?.location).toContain("Amman");
      expect(detail.itinerary.at(-1)?.location).toContain("Cairo");
      expect(dayPhotos(detail.itinerary, summary.photos)).toEqual(
        detail.itinerary.map((day) => day.photo ?? undefined),
      );
      const file = readFileSync("content/itineraries/" + slug + ".pdf");
      expect(file.subarray(0, 5).toString()).toBe("%PDF-");
      expect(file.includes("/Launch")).toBe(false);
    },
  );
  it("keeps the group size and flight, visa and tax inclusions exclusive to the ziyarat", () => {
    expect(
      ownerTours
        .filter(
          ({ summary }) =>
            summary.inclusions.length || summary.groupTour?.groupSize,
        )
        .map(({ summary }) => summary.slug),
    ).toEqual(["baitul-muqaddas-ziyarat"]);
    expect(ownerTours[0]?.summary.groupTour?.groupSize).toEqual(48);
  });
  it("matches the countries visited and differentiates the two Petra routes", () => {
    const items = ownerTours.map((r) => r.summary);
    for (const country of ["jordan", "israel", "palestine", "egypt"]) {
      expect(
        selectLocalPackages(items, {
          country,
          category: "pilgrimage",
          style: "",
          page: 1,
          length: "8-plus",
        }).total,
      ).toBe(3);
    }
    expect(
      selectLocalPackages(items, {
        country: "",
        style: "",
        q: "Petra",
        page: 1,
        length: "",
      }).total,
    ).toBe(2);
    expect(
      selectLocalPackages(items, {
        country: "india",
        style: "",
        page: 1,
        length: "",
      }).total,
    ).toBe(0);
  });
});
