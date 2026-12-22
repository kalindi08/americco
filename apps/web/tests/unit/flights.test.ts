import { expect, it } from "vitest";
import {
  airports,
  check,
  describe as label,
  legsFor,
  localToday,
  partyLabel,
  planned,
  shift,
  withKind,
  type Trip,
} from "../../features/home/flights";
import { ideas } from "../../features/home/ideas";

const today = "2026-12-22";

it("UX-05 starts with a valid round trip three weeks out", () => {
  const trip = planned(today);
  expect(trip.legs[0]?.date).toBe("2027-01-12");
  expect(trip.back).toBe("2027-01-18");
  expect(check(trip, today)).toEqual({});
});

it("formats calendar days the same way on any time zone", () => {
  expect(label("2026-12-23")).toEqual({
    day: "23",
    month: "Dec ’26",
    weekday: "Wednesday",
    full: "Wednesday 23 Dec 2026",
  });
  expect(shift("2026-12-30", 3)).toBe("2027-01-02");
  expect(shift("2028-02-28", 1)).toBe("2028-02-29");
  expect(localToday(new Date(2027, 0, 5, 23, 30))).toBe("2027-01-05");
});

it("explains each problem next to the field it belongs to", () => {
  const trip: Trip = {
    ...planned(today),
    legs: [{ from: "DEL", to: "DEL", date: "2026-12-01" }],
    back: "",
  };
  expect(check(trip, today)).toEqual({
    "leg-0-to": "Choose a different arrival city for your flight.",
    "leg-0-date": "The departure date for your flight has already passed.",
    back: "Add a return date, or switch to one way.",
  });
  expect(check({ ...planned(today), back: "2027-01-01" }, today).back).toBe(
    "Your return can’t be before you leave.",
  );
  expect(check({ ...planned(today), kind: "oneway", back: "" }, today)).toEqual(
    {},
  );
});

it("keeps multi-city flights in order", () => {
  const trip = withKind(planned(today), "multi");
  expect(legsFor(trip).map((leg) => [leg.from, leg.to])).toEqual([
    ["DEL", "DPS"],
    ["DPS", "DEL"],
  ]);
  expect(check(trip, today)).toEqual({});
  const early = {
    ...trip,
    legs: [trip.legs[0]!, { ...trip.legs[1]!, date: "2027-01-02" }],
  };
  expect(check(early, today)).toEqual({
    "leg-1-date": "Flight 2 can’t leave before flight 1.",
  });
  expect(legsFor(withKind(trip, "oneway"))).toHaveLength(1);
});

it.each([
  [
    { adults: 0, children: 1, infants: 0 },
    "At least one adult needs to travel.",
  ],
  [{ adults: 5, children: 4, infants: 1 }, "Plan for 9 travellers or fewer."],
  [
    { adults: 1, children: 0, infants: 2 },
    "Each infant needs an adult to travel with.",
  ],
])("checks the travelling party %o", (party, problem) => {
  expect(check({ ...planned(today), party }, today).party).toBe(problem);
});

it("describes the party in plain words", () => {
  expect(partyLabel({ adults: 1, children: 0, infants: 0 })).toBe("1 adult");
  expect(partyLabel({ adults: 2, children: 1, infants: 2 })).toBe(
    "2 adults, 1 child, 2 infants",
  );
});

it("links destination airports only to places with sample holidays", () => {
  const places = new Set(ideas.map((idea) => idea.place));
  for (const item of airports)
    if ("place" in item) expect(places).toContain(item.place);
  expect(new Set(airports.map((item) => item.code)).size).toBe(airports.length);
});
