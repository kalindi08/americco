import { expect, it } from "vitest";
import { activeOffers, offers, type Offer } from "../../features/home/offers";
import { israelPlaces } from "../../features/home/israel";

const sample: Offer = {
  id: "sample-offer",
  title: "Sample campaign",
  status: "published",
  startsAt: "2026-12-01T00:00:00Z",
  endsAt: "2027-01-01T00:00:00Z",
  destination: "Israel",
  photo: "israel",
  description: "Verified campaign text.",
  href: "/destinations/israel",
  cta: "Explore destination",
};

it("keeps the local preview campaigns active without a price claim", () => {
  const now = new Date("2026-12-23T12:00:00Z");
  const current = activeOffers(now);
  expect(current.map((offer) => offer.id)).toEqual(
    offers.map((offer) => offer.id),
  );
  expect(current.length).toBeGreaterThan(0);
  for (const offer of current) {
    expect(offer.description).toMatch(/No price, discount or availability/);
    expect(offer.href.startsWith("/destinations/")).toBe(true);
  }
});

it("hides draft, future and expired campaigns", () => {
  const now = new Date("2026-12-23T12:00:00Z");
  expect(
    activeOffers(now, [
      sample,
      { ...sample, id: "draft", status: "draft" },
      { ...sample, id: "future", startsAt: "2026-12-24T00:00:00Z" },
      { ...sample, id: "ended", endsAt: "2026-12-23T12:00:00Z" },
    ]).map((offer) => offer.id),
  ).toEqual(["sample-offer"]);
});

it("keeps the Israel promotion to the requested places", () => {
  expect(israelPlaces.map((place) => place.title)).toEqual([
    "Jerusalem",
    "Tel Aviv",
    "Haifa",
    "Eilat",
    "Nazareth",
    "Dead Sea",
  ]);
});
