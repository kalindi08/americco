import { legsFor, type Problems, type Trip } from "../home/flights";
import type { Ride, Stay } from "../home/planners";

// Mirrors POST /api/v1/enquiries. The API validates everything again.
type Passengers = { adults: number; children: number; infants: number };
export type FlightEnquiry = {
  kind: "flight";
  journey: "one_way" | "round_trip" | "multi_city";
  legs: { origin: string; destination: string; departure_date: string }[];
  return_date: string | null;
  passengers: Passengers;
  cabin: "economy" | "premium_economy" | "business" | "first";
};
export type StayEnquiry = {
  kind: "stay";
  city: string;
  check_in: string;
  check_out: string;
  rooms: number;
  adults: number;
  children: number;
};
export type BusEnquiry = {
  kind: "bus";
  origin: string;
  destination: string;
  travel_date: string;
  seats: number;
};
export const budgetBands = {
  not_specified: "No preference yet",
  under_50000: "Under ₹50,000",
  "50000_100000": "₹50,000–₹1,00,000",
  "100000_200000": "₹1,00,000–₹2,00,000",
  over_200000: "Over ₹2,00,000",
} as const;
export type BudgetBand = keyof typeof budgetBands;
export const holidayStyles = {
  beach: "Beach",
  mountains: "Mountains",
  culture: "Culture",
  city: "City",
} as const;
export type HolidayStyle = keyof typeof holidayStyles;
export type HolidayEnquiry = {
  kind: "holiday" | "package" | "customize";
  destination: string | null;
  package: string | null;
  party: Passengers;
  departure_city?: string | null;
  travel_start?: string | null;
  travel_end?: string | null;
  flexible_dates?: boolean;
  holiday_type?: HolidayStyle | null;
  hotel_preference?: string | null;
  transfer_preference?: string | null;
  budget?: BudgetBand | null;
};
export const callbackWindows = {
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening",
} as const;
export type CallbackWindow = keyof typeof callbackWindows;
export type CallbackEnquiry = {
  kind: "callback";
  preferred_date: string | null;
  preferred_window: CallbackWindow | null;
};
export type EnquiryTrip =
  FlightEnquiry | StayEnquiry | BusEnquiry | HolidayEnquiry | CallbackEnquiry;

export type Contact = {
  name: string;
  email: string;
  phone: string;
  contactBy: "email" | "phone";
  message: string;
  consent: boolean;
};
export type Outcome = "received" | "invalid" | "limited" | "unavailable";

export const messageLimit = 1000;
export const retentionDays = 180;
export const emptyContact: Contact = {
  name: "",
  email: "",
  phone: "",
  contactBy: "email",
  message: "",
  consent: false,
};

const journeys = {
  oneway: "one_way",
  round: "round_trip",
  multi: "multi_city",
} as const;
const cabins = {
  Economy: "economy",
  "Premium economy": "premium_economy",
  Business: "business",
  First: "first",
} as const;

export function flightEnquiry(trip: Trip): FlightEnquiry {
  return {
    kind: "flight",
    journey: journeys[trip.kind],
    legs: legsFor(trip).map((leg) => ({
      origin: leg.from,
      destination: leg.to,
      departure_date: leg.date,
    })),
    return_date: trip.kind === "round" ? trip.back : null,
    passengers: { ...trip.party },
    cabin: cabins[trip.cabin],
  };
}
export function stayEnquiry(stay: Stay): StayEnquiry {
  return {
    kind: "stay",
    city: stay.city,
    check_in: stay.checkIn,
    check_out: stay.checkOut,
    rooms: stay.rooms,
    adults: stay.adults,
    children: stay.children,
  };
}
export function busEnquiry(ride: Ride): BusEnquiry {
  return {
    kind: "bus",
    origin: ride.from,
    destination: ride.to,
    travel_date: ride.date,
    seats: ride.seats,
  };
}

const controls = /[\u0000-\u001f\u007f]/;
const emailPattern = /^[^@\s]{1,64}@[^@\s]+\.[^@\s]+$/;
const phonePattern = /^\+?[0-9][0-9 ()-]{6,18}$/;

// Field keys match the control ids.
export function checkContact(contact: Contact): Problems {
  const problems: Problems = {};
  const name = contact.name.trim();
  const email = contact.email.trim();
  const phone = contact.phone.trim();
  if (name.length < 2 || name.length > 80 || controls.test(name))
    problems["enquiry-name"] = "Add your name.";
  if (email && (email.length > 254 || !emailPattern.test(email)))
    problems["enquiry-email"] = "Check the email address.";
  if (phone && (phone.length > 20 || !phonePattern.test(phone)))
    problems["enquiry-phone"] =
      "Use digits for the phone number, like +91 98765 43210.";
  if (!email && !phone)
    problems["enquiry-email"] = "Add an email address or a phone number.";
  else if (contact.contactBy === "email" && !email)
    problems["enquiry-email"] = "Add an email address, or choose phone.";
  else if (contact.contactBy === "phone" && !phone)
    problems["enquiry-phone"] = "Add a phone number, or choose email.";
  if (contact.message.length > messageLimit)
    problems["enquiry-message"] = "Keep the message to 1,000 characters.";
  else if (/[\u0000-\u0009\u000b-\u001f\u007f]/.test(contact.message))
    problems["enquiry-message"] = "Remove special characters from the message.";
  if (!contact.consent)
    problems["enquiry-consent"] = "Tick the box so we can reply to you.";
  return problems;
}

/** The request body. Only known fields are copied from what the browser sent. */
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function enquiryBody(
  trip: EnquiryTrip,
  contact: Contact,
  elapsedMs: number,
  website: string,
  idempotencyKey = "",
) {
  return {
    trip: pickTrip(trip),
    name: contact.name.trim(),
    email: contact.email.trim() || null,
    phone: contact.phone.trim() || null,
    contact_by: contact.contactBy,
    message: contact.message.trim(),
    consent: contact.consent,
    website,
    elapsed_ms: Math.max(0, Math.min(86_400_000, Math.round(elapsedMs))),
    ...(uuidPattern.test(idempotencyKey)
      ? { idempotency_key: idempotencyKey }
      : {}),
  };
}

function pickTrip(trip: EnquiryTrip): EnquiryTrip {
  switch (trip.kind) {
    case "flight":
      return {
        kind: "flight",
        journey: trip.journey,
        legs: trip.legs.slice(0, 4).map((leg) => ({
          origin: leg.origin,
          destination: leg.destination,
          departure_date: leg.departure_date,
        })),
        return_date: trip.return_date,
        passengers: {
          adults: trip.passengers.adults,
          children: trip.passengers.children,
          infants: trip.passengers.infants,
        },
        cabin: trip.cabin,
      };
    case "stay":
      return stayEnquiry({
        city: trip.city,
        checkIn: trip.check_in,
        checkOut: trip.check_out,
        rooms: trip.rooms,
        adults: trip.adults,
        children: trip.children,
      });
    case "bus":
      return busEnquiry({
        from: trip.origin,
        to: trip.destination,
        date: trip.travel_date,
        seats: trip.seats,
      });
    case "callback":
      return {
        kind: "callback",
        preferred_date: trip.preferred_date || null,
        preferred_window: trip.preferred_window || null,
      };
    case "holiday":
    case "package":
    case "customize":
      return {
        kind: trip.kind,
        destination: trip.destination,
        package: trip.package,
        party: {
          adults: trip.party.adults,
          children: trip.party.children,
          infants: trip.party.infants,
        },
        departure_city: trip.departure_city?.trim() || null,
        travel_start: trip.flexible_dates ? null : trip.travel_start || null,
        travel_end: trip.flexible_dates ? null : trip.travel_end || null,
        flexible_dates: Boolean(trip.flexible_dates),
        holiday_type: trip.holiday_type || null,
        hotel_preference: trip.hotel_preference?.trim() || null,
        transfer_preference: trip.transfer_preference?.trim() || null,
        budget: trip.budget || null,
      };
  }
}

const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function holidayEnquiry(
  kind: HolidayEnquiry["kind"],
  destination: string,
  packageSlug: string,
  party: Passengers,
  extras: Partial<HolidayEnquiry> = {},
): HolidayEnquiry {
  return {
    kind,
    destination: destination || null,
    package: packageSlug || null,
    party,
    departure_city: extras.departure_city || null,
    travel_start: extras.travel_start || null,
    travel_end: extras.travel_end || null,
    flexible_dates: Boolean(extras.flexible_dates),
    holiday_type: extras.holiday_type || null,
    hotel_preference: extras.hotel_preference || null,
    transfer_preference: extras.transfer_preference || null,
    budget: extras.budget || null,
  };
}

export function checkHoliday(trip: HolidayEnquiry): Problems {
  const problems: Problems = {};
  if (
    trip.destination &&
    (!slugPattern.test(trip.destination) || trip.destination.length > 40)
  )
    problems["enquiry-destination"] = "Choose a destination from the list.";
  if (
    trip.package &&
    (!slugPattern.test(trip.package) || trip.package.length > 64)
  )
    problems["enquiry-package"] = "Choose a holiday package from the list.";
  if (trip.kind === "package" && !trip.package)
    problems["enquiry-package"] = "Add the holiday package.";
  if (trip.kind !== "package" && !trip.destination && !trip.package)
    problems["enquiry-destination"] = "Add a destination.";
  const { adults, children, infants } = trip.party;
  if (
    !Number.isInteger(adults) ||
    !Number.isInteger(children) ||
    !Number.isInteger(infants) ||
    adults < 1 ||
    adults > 9 ||
    children < 0 ||
    children > 8 ||
    infants < 0 ||
    infants > 4 ||
    infants > adults ||
    adults + children + infants > 9
  )
    problems["enquiry-adults"] = "Check the travelling party.";
  const city = trip.departure_city?.trim() ?? "";
  if (city && (city.length > 40 || controls.test(city)))
    problems["enquiry-city"] = "Keep the departure city to 40 characters.";
  const start = trip.travel_start ?? "";
  const end = trip.travel_end ?? "";
  if (!trip.flexible_dates && (start || end)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end))
      problems["enquiry-start"] =
        "Choose a start and end date, or mark dates as flexible.";
    else if (end < start)
      problems["enquiry-end"] =
        "The return date must be on or after the departure date.";
  }
  if (trip.hotel_preference && trip.hotel_preference.length > 80)
    problems["enquiry-hotel"] = "Keep the hotel preference to 80 characters.";
  if (trip.transfer_preference && trip.transfer_preference.length > 80)
    problems["enquiry-transfer"] =
      "Keep the transfer preference to 80 characters.";
  return problems;
}

export function checkCallback(
  trip: CallbackEnquiry,
  contact: Contact,
): Problems {
  const problems: Problems = { ...checkContact(contact) };
  if (!contact.phone.trim())
    problems["enquiry-phone"] = "Add a phone number for the callback.";
  if (contact.contactBy !== "phone")
    problems["enquiry-phone"] = "A callback uses your phone number.";
  const day = trip.preferred_date ?? "";
  if (day && !/^\d{4}-\d{2}-\d{2}$/.test(day))
    problems["callback-date"] = "Choose a valid callback date.";
  if (
    trip.preferred_window &&
    !Object.hasOwn(callbackWindows, trip.preferred_window)
  )
    problems["callback-window"] = "Choose a callback window from the list.";
  return problems;
}
