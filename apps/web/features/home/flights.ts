// UX-05 local trip planner. Nothing here searches fares or reaches the booking platform.
export const airports = [
  {
    code: "DEL",
    city: "New Delhi",
    name: "Indira Gandhi International",
    region: "India",
  },
  {
    code: "BOM",
    city: "Mumbai",
    name: "Chhatrapati Shivaji Maharaj International",
    region: "India",
  },
  {
    code: "BLR",
    city: "Bengaluru",
    name: "Kempegowda International",
    region: "India",
  },
  {
    code: "CCU",
    city: "Kolkata",
    name: "Netaji Subhas Chandra Bose International",
    region: "India",
  },
  {
    code: "MAA",
    city: "Chennai",
    name: "Chennai International",
    region: "India",
  },
  {
    code: "HYD",
    city: "Hyderabad",
    name: "Rajiv Gandhi International",
    region: "India",
  },
  { code: "COK", city: "Kochi", name: "Cochin International", region: "India" },
  {
    code: "JAI",
    city: "Jaipur",
    name: "Jaipur International",
    region: "India",
    place: "Rajasthan",
  },
  {
    code: "DXB",
    city: "Dubai",
    name: "Dubai International",
    region: "Abroad",
    place: "Dubai",
  },
  {
    code: "DPS",
    city: "Bali",
    name: "I Gusti Ngurah Rai International",
    region: "Abroad",
    place: "Bali",
  },
  { code: "BKK", city: "Bangkok", name: "Suvarnabhumi", region: "Abroad" },
  {
    code: "KBV",
    city: "Krabi",
    name: "Krabi International",
    region: "Abroad",
    place: "Thailand",
  },
  { code: "SIN", city: "Singapore", name: "Changi", region: "Abroad" },
  {
    code: "ZRH",
    city: "Zurich",
    name: "Zurich Airport",
    region: "Abroad",
    place: "Switzerland",
  },
  {
    code: "NAV",
    city: "Cappadocia",
    name: "Nevşehir Kapadokya",
    region: "Abroad",
    place: "Cappadocia",
  },
  { code: "LHR", city: "London", name: "Heathrow", region: "Abroad" },
] as const;
export type Airport = (typeof airports)[number];
export type Code = Airport["code"];

export const cabins = [
  "Economy",
  "Premium economy",
  "Business",
  "First",
] as const;
export type Cabin = (typeof cabins)[number];
export const kinds = [
  ["oneway", "One way"],
  ["round", "Round trip"],
  ["multi", "Multi-city"],
] as const;
export type Kind = (typeof kinds)[number][0];

export type Leg = { from: Code; to: Code; date: string };
export type Party = { adults: number; children: number; infants: number };
export type Trip = {
  kind: Kind;
  legs: Leg[];
  back: string;
  party: Party;
  cabin: Cabin;
};

export const limits = { travellers: 9, legs: 4 };

export function airport(code: Code): Airport {
  return airports.find((item) => item.code === code) ?? airports[0];
}

// Dates are ISO calendar days (YYYY-MM-DD), handled in UTC so server and browser agree.
function day(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1));
}
export function shift(iso: string, days: number) {
  const date = day(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const weekdays = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
export function describe(iso: string) {
  const date = day(iso);
  return {
    day: String(date.getUTCDate()),
    month: `${months[date.getUTCMonth()]} ’${String(date.getUTCFullYear()).slice(2)}`,
    weekday: weekdays[date.getUTCDay()] ?? "",
    full: `${weekdays[date.getUTCDay()]} ${date.getUTCDate()} ${months[date.getUTCMonth()]} ${date.getUTCFullYear()}`,
  };
}
export function localToday(now = new Date()) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function travellers({ adults, children, infants }: Party) {
  return adults + children + infants;
}
export function partyLabel({ adults, children, infants }: Party) {
  const count = (n: number, one: string, many: string) =>
    `${n} ${n === 1 ? one : many}`;
  return [
    count(adults, "adult", "adults"),
    children && count(children, "child", "children"),
    infants && count(infants, "infant", "infants"),
  ]
    .filter(Boolean)
    .join(", ");
}

export function planned(today: string): Trip {
  return {
    kind: "round",
    legs: [{ from: "DEL", to: "DPS", date: shift(today, 21) }],
    back: shift(today, 27),
    party: { adults: 1, children: 0, infants: 0 },
    cabin: "Economy",
  };
}

export function legsFor(trip: Trip) {
  return trip.kind === "multi" ? trip.legs : trip.legs.slice(0, 1);
}

export function withKind(trip: Trip, kind: Kind): Trip {
  const first = trip.legs[0] ?? planned(localToday()).legs[0]!;
  if (kind === "multi" && trip.legs.length < 2)
    return {
      ...trip,
      kind,
      legs: [
        first,
        {
          from: first.to,
          to: first.from,
          date: trip.back || shift(first.date, 5),
        },
      ],
    };
  return { ...trip, kind };
}

export type Problems = Partial<Record<string, string>>;

// Field keys match the control ids: leg-0-from, leg-1-date, back, party.
export function check(trip: Trip, today: string): Problems {
  const problems: Problems = {};
  legsFor(trip).forEach((leg, i) => {
    const name = trip.kind === "multi" ? `flight ${i + 1}` : "your flight";
    if (leg.from === leg.to)
      problems[`leg-${i}-to`] = `Choose a different arrival city for ${name}.`;
    if (!leg.date)
      problems[`leg-${i}-date`] = `Add a departure date for ${name}.`;
    else if (leg.date < today)
      problems[`leg-${i}-date`] =
        `The departure date for ${name} has already passed.`;
    else if (i > 0) {
      const before = trip.legs[i - 1]?.date;
      if (before && leg.date < before)
        problems[`leg-${i}-date`] =
          `Flight ${i + 1} can’t leave before flight ${i}.`;
    }
  });
  if (trip.kind === "round") {
    const out = trip.legs[0]?.date ?? "";
    if (!trip.back) problems.back = "Add a return date, or switch to one way.";
    else if (out && trip.back < out)
      problems.back = "Your return can’t be before you leave.";
  }
  const { adults, infants } = trip.party;
  if (adults < 1) problems.party = "At least one adult needs to travel.";
  else if (travellers(trip.party) > limits.travellers)
    problems.party = `Plan for ${limits.travellers} travellers or fewer.`;
  else if (infants > adults)
    problems.party = "Each infant needs an adult to travel with.";
  return problems;
}
