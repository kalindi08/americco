import "server-only";
import type { Outcome } from "../../features/enquiry/model";
import { localApi } from "./client";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type Receipt = { outcome: Outcome; reference?: string };

export async function sendEnquiry(body: object): Promise<Outcome> {
  return (await sendEnquiryReceipt(body)).outcome;
}

export async function sendEnquiryReceipt(body: object): Promise<Receipt> {
  const json = JSON.stringify(body);
  if (json.length > 4096) return { outcome: "invalid" };
  const { status, data } = await localApi("/api/v1/enquiries", json);
  if (
    status === 202 &&
    !!data &&
    typeof data === "object" &&
    (data as { status?: unknown }).status === "received"
  ) {
    const reference = (data as { reference?: unknown }).reference;
    return typeof reference === "string" && uuidPattern.test(reference)
      ? { outcome: "received", reference }
      : { outcome: "received" };
  }
  if (status === 429) return { outcome: "limited" };
  if ([400, 413, 415, 422].includes(status)) return { outcome: "invalid" };
  return { outcome: "unavailable" };
}
