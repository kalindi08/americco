import { shift, type Problems } from "./flights";

// UX planning for stays and bus journeys. Nothing here searches rates, seats or the booking platform.
export const stayLimits = { rooms: 5, adults: 10, children: 6, nights: 30 };
export const busLimits = { seats: 6 };

export const stayTypes = ["All stays", "Hotels", "Resorts", "Villas"] as const;
export const busTypes = [
  "AC Sleeper",
  "AC Seater",
  "Non-AC Sleeper",
  "Non-AC Seater",
] as const;
export type Stay = {
  stayType?: (typeof stayTypes)[number];
  city: string;
  checkIn: string;
  checkOut: string;
  rooms: number;
  adults: number;
  children: number;
};
export type Ride = {
  from: string;
  to: string;
  date: string;
  seats: number;
  back?: string;
  busType?: string;
};

export function plannedStay(today: string): Stay {
  return {
    city: "",
    checkIn: shift(today, 21),
    checkOut: shift(today, 24),
    rooms: 1,
    adults: 2,
    children: 0,
  };
}
export function plannedRide(today: string): Ride {
  return { from: "", to: "", date: shift(today, 7), seats: 1 };
}

const day = 86_400_000;
export function nights({ checkIn, checkOut }: Stay) {
  return Math.round(
    (Date.parse(`${checkOut}T00:00:00Z`) - Date.parse(`${checkIn}T00:00:00Z`)) /
      day,
  );
}

const count = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;
export function guestLabel({ rooms, adults, children }: Stay) {
  return [
    count(rooms, "room", "rooms"),
    count(adults, "adult", "adults"),
    children && count(children, "child", "children"),
  ]
    .filter(Boolean)
    .join(", ");
}
export function seatLabel(seats: number) {
  return count(seats, "passenger", "passengers");
}

// Field keys match the control ids.
export function checkStay(stay: Stay, today: string): Problems {
  const problems: Problems = {};
  if (!stay.city)
    problems["stay-city"] = "Type and choose where you’d like to stay.";
  if (!stay.checkIn) problems["stay-in"] = "Add a check-in date.";
  else if (stay.checkIn < today)
    problems["stay-in"] = "The check-in date has already passed.";
  if (!stay.checkOut) problems["stay-out"] = "Add a check-out date.";
  else if (stay.checkIn && stay.checkOut <= stay.checkIn)
    problems["stay-out"] = "Check-out needs to be after check-in.";
  else if (stay.checkIn && nights(stay) > stayLimits.nights)
    problems["stay-out"] =
      `Plan stays of ${stayLimits.nights} nights or fewer.`;
  const { rooms, adults, children } = stay;
  if (
    rooms < 1 ||
    rooms > stayLimits.rooms ||
    adults > stayLimits.adults ||
    children > stayLimits.children
  )
    problems["stay-guests"] =
      `Plan up to ${stayLimits.rooms} rooms, ${stayLimits.adults} adults and ${stayLimits.children} children.`;
  else if (adults < rooms)
    problems["stay-guests"] = "Each room needs at least one adult.";
  return problems;
}

export function checkRide(ride: Ride, today: string): Problems {
  const problems: Problems = {};
  if (!ride.from) problems["bus-from"] = "Type and choose a departure city.";
  if (!ride.to) problems["bus-to"] = "Type and choose a destination city.";
  else if (ride.from === ride.to)
    problems["bus-to"] = "Choose a different destination city.";
  if (!ride.date) problems["bus-date"] = "Add a travel date.";
  else if (ride.date < today)
    problems["bus-date"] = "The travel date has already passed.";
  if (ride.back !== undefined && (!ride.back || ride.back < ride.date))
    problems["bus-back"] = "Choose a return on or after departure.";
  if (ride.seats < 1 || ride.seats > busLimits.seats)
    problems["bus-seats"] = `Plan for ${busLimits.seats} passengers or fewer.`;
  return problems;
}
