import "server-only";
import { cache } from "react";
import type { PublicAffiliation } from "@/features/footer/recognition";
import { localApi } from "./client";

export type { PublicAffiliation };

function isAffiliation(value: unknown): value is PublicAffiliation {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.slug === "string" &&
    typeof item.organization_name === "string" &&
    typeof item.logo_path === "string" &&
    item.logo_path.startsWith("/affiliations/") &&
    typeof item.alt_text === "string" &&
    typeof item.affiliation_type === "string" &&
    (item.public_url === null || typeof item.public_url === "string")
  );
}

export const listPublicAffiliations = cache(
  async (): Promise<PublicAffiliation[]> => {
    const result = await localApi("/api/v1/affiliations");
    if (
      result.status !== 200 ||
      !result.data ||
      typeof result.data !== "object" ||
      !Array.isArray((result.data as { items?: unknown }).items)
    )
      return [];
    return ((result.data as { items: unknown[] }).items ?? []).filter(
      isAffiliation,
    );
  },
);
