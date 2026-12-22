import { expect, it } from "vitest";
import {
  checkRide,
  checkStay,
  guestLabel,
  nights,
  plannedRide,
  plannedStay,
} from "../../features/home/planners";

const today = "2027-01-10";

it("plans a stay with no place chosen yet and explains each problem", () => {
  const stay = plannedStay(today);
  expect(stay).toMatchObject({ city: "", checkIn: "2027-01-31", rooms: 1 });
  expect(nights(stay)).toBe(3);
  expect(checkStay(stay, today)).toEqual({
    "stay-city": "Type and choose where you’d like to stay.",
  });
  expect(checkStay({ ...stay, city: "goa" }, today)).toEqual({});
  expect(
    checkStay(
      {
        ...stay,
        city: "goa",
        checkIn: "2027-01-09",
        checkOut: "2027-01-09",
        rooms: 3,
        adults: 2,
      },
      today,
    ),
  ).toEqual({
    "stay-in": "The check-in date has already passed.",
    "stay-out": "Check-out needs to be after check-in.",
    "stay-guests": "Each room needs at least one adult.",
  });
  expect(
    checkStay({ ...stay, city: "goa", checkOut: "2027-03-31" }, today)[
      "stay-out"
    ],
  ).toBe("Plan stays of 30 nights or fewer.");
  expect(guestLabel({ ...stay, rooms: 2, adults: 3, children: 1 })).toBe(
    "2 rooms, 3 adults, 1 child",
  );
});

it("plans a bus journey between two different cities", () => {
  const ride = plannedRide(today);
  expect(ride).toEqual({ from: "", to: "", date: "2027-01-17", seats: 1 });
  expect(Object.keys(checkRide(ride, today))).toEqual(["bus-from", "bus-to"]);
  expect(
    checkRide({ ...ride, from: "jaipur", to: "jaipur", seats: 7 }, today),
  ).toEqual({
    "bus-to": "Choose a different destination city.",
    "bus-seats": "Plan for 6 passengers or fewer.",
  });
  expect(
    checkRide({ ...ride, from: "jaipur", to: "udaipur", date: "" }, today),
  ).toEqual({ "bus-date": "Add a travel date." });
  expect(checkRide({ ...ride, from: "jaipur", to: "udaipur" }, today)).toEqual(
    {},
  );
});
