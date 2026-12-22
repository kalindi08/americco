"use server";

import { sendEnquiry } from "../../lib/api/enquiries";
import {
  checkContact,
  enquiryBody,
  type Contact,
  type EnquiryTrip,
  type Outcome,
} from "./model";

export async function submitEnquiry(
  trip: EnquiryTrip,
  contact: Contact,
  elapsedMs: number,
  website: string,
): Promise<Outcome> {
  // Arguments come from the browser: check shapes before anything is forwarded.
  if (
    !trip ||
    typeof trip !== "object" ||
    !["flight", "stay", "bus"].includes(trip.kind) ||
    !contact ||
    typeof contact !== "object" ||
    typeof contact.name !== "string" ||
    typeof contact.email !== "string" ||
    typeof contact.phone !== "string" ||
    typeof contact.message !== "string" ||
    typeof contact.consent !== "boolean" ||
    !["email", "phone"].includes(contact.contactBy) ||
    typeof elapsedMs !== "number" ||
    !Number.isFinite(elapsedMs) ||
    typeof website !== "string" ||
    website.length > 200
  )
    return "invalid";
  if (Object.keys(checkContact(contact)).length > 0) return "invalid";
  try {
    return await sendEnquiry(enquiryBody(trip, contact, elapsedMs, website));
  } catch {
    return "invalid";
  }
}
