"use server";

import { sendEnquiry, sendEnquiryReceipt } from "../../lib/api/enquiries";
import {
  checkCallback,
  checkContact,
  checkHoliday,
  enquiryBody,
  type Contact,
  type EnquiryTrip,
  type Outcome,
} from "./model";

function validShape(
  trip: EnquiryTrip,
  contact: Contact,
  elapsedMs: number,
  website: string,
) {
  return (
    !!trip &&
    typeof trip === "object" &&
    [
      "flight",
      "stay",
      "bus",
      "holiday",
      "package",
      "customize",
      "callback",
    ].includes(trip.kind) &&
    !!contact &&
    typeof contact === "object" &&
    typeof contact.name === "string" &&
    typeof contact.email === "string" &&
    typeof contact.phone === "string" &&
    typeof contact.message === "string" &&
    typeof contact.consent === "boolean" &&
    ["email", "phone"].includes(contact.contactBy) &&
    typeof elapsedMs === "number" &&
    Number.isFinite(elapsedMs) &&
    typeof website === "string" &&
    website.length <= 200
  );
}

export async function submitEnquiry(
  trip: EnquiryTrip,
  contact: Contact,
  elapsedMs: number,
  website: string,
): Promise<Outcome> {
  if (!validShape(trip, contact, elapsedMs, website)) return "invalid";
  if (Object.keys(checkContact(contact)).length > 0) return "invalid";
  if (
    (trip.kind === "holiday" ||
      trip.kind === "package" ||
      trip.kind === "customize") &&
    Object.keys(checkHoliday(trip)).length > 0
  )
    return "invalid";
  try {
    return await sendEnquiry(enquiryBody(trip, contact, elapsedMs, website));
  } catch {
    return "invalid";
  }
}

export async function submitHolidayEnquiry(
  trip: EnquiryTrip,
  contact: Contact,
  elapsedMs: number,
  website: string,
  idempotencyKey: string,
): Promise<{ outcome: Outcome; reference?: string }> {
  if (
    !validShape(trip, contact, elapsedMs, website) ||
    typeof idempotencyKey !== "string" ||
    idempotencyKey.length > 36
  )
    return { outcome: "invalid" };
  if (Object.keys(checkContact(contact)).length > 0)
    return { outcome: "invalid" };
  if (
    (trip.kind === "holiday" ||
      trip.kind === "package" ||
      trip.kind === "customize") &&
    Object.keys(checkHoliday(trip)).length > 0
  )
    return { outcome: "invalid" };
  if (
    trip.kind === "callback" &&
    Object.keys(checkCallback(trip, contact)).length > 0
  )
    return { outcome: "invalid" };
  try {
    const receipt = await sendEnquiryReceipt(
      enquiryBody(trip, contact, elapsedMs, website, idempotencyKey),
    );
    if (receipt.outcome === "received" && !receipt.reference)
      return { outcome: "unavailable" };
    return receipt;
  } catch {
    return { outcome: "unavailable" };
  }
}
