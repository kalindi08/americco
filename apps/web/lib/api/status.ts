import "server-only";
import type { components, paths } from "@americco/contracts";
import { localApi } from "./client";

type Status = components["schemas"]["Status"];
const path = "/api/v1/status" satisfies keyof paths;

function valid(data: unknown): data is Status {
  if (
    !data ||
    typeof data !== "object" ||
    !("version" in data) ||
    data.version !== "1" ||
    !("partner" in data)
  )
    return false;
  const partner = data.partner;
  return (
    !!partner &&
    typeof partner === "object" &&
    "source" in partner &&
    (partner.source === "disabled" || partner.source === "development_mock") &&
    "handoff" in partner &&
    partner.handoff === false &&
    "revalidation" in partner &&
    partner.revalidation === false &&
    "status_verification" in partner &&
    partner.status_verification === false
  );
}

export async function readStatus(): Promise<Status | null> {
  const { data } = await localApi(path);
  return valid(data) ? data : null;
}
