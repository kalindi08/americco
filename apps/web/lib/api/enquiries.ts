import "server-only";
import type { Outcome } from "../../features/enquiry/model";
import { localApi } from "./client";

export async function sendEnquiry(body: object): Promise<Outcome> {
  const json = JSON.stringify(body);
  if (json.length > 4096) return "invalid";
  const { status, data } = await localApi("/api/v1/enquiries", json);
  if (
    status === 202 &&
    !!data &&
    typeof data === "object" &&
    (data as { status?: unknown }).status === "received"
  )
    return "received";
  if (status === 429) return "limited";
  if ([400, 413, 415, 422].includes(status)) return "invalid";
  return "unavailable";
}
