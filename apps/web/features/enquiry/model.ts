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
export type EnquiryTrip = FlightEnquiry | StayEnquiry | BusEnquiry;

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
export function enquiryBody(
  trip: EnquiryTrip,
  contact: Contact,
  elapsedMs: number,
  website: string,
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
  }
}
