import { expect, it } from "vitest";
import {
  ideas,
  filters,
  matches,
  itineraries,
  lengths,
} from "../../features/home/ideas";

it("UX-03 keeps every example reachable, with no repeated places", () => {
  expect(new Set(itineraries.map((trip) => trip.place))).toEqual(
    new Set(ideas.map((trip) => trip.place)),
  );
  expect(ideas).toHaveLength(
    new Set(itineraries.map((trip) => trip.place)).size,
  );
  expect(ideas.every((idea) => matches(idea, filters))).toBe(true);
});

it("combines style, destination and duration with an empty outcome", () => {
  const trips = ideas.filter((idea) =>
    matches(idea, { place: "Bali", style: "Culture", length: "5–7 days" }),
  );
  expect(trips.map((t) => t.place)).toEqual(["Bali"]);
  expect(
    ideas.some((idea) =>
      matches(idea, { ...filters, place: "Bali", style: "City" }),
    ),
  ).toBe(false);
});

it.each([
  [4, 0],
  [5, 1],
  [7, 1],
  [8, 2],
])("selects one duration for %i days", (days, group) => {
  const example = ideas[0]!;
  expect(
    lengths.filter((length) =>
      matches({ ...example, days }, { ...filters, length }),
    ),
  ).toEqual([lengths[group]]);
});
