import "server-only";
import type { components, paths } from "@americco/contracts";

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
  const origin = process.env.API_BASE_URL ?? "http://127.0.0.1:8000";
  if (origin !== "http://api:8000" && origin !== "http://127.0.0.1:8000")
    return null;
  try {
    const result = await fetch(origin + path, {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(3000),
    });
    if (!result.ok) return null;
    const data: unknown = await result.json();
    return valid(data) ? data : null;
  } catch {
    return null;
  }
}
