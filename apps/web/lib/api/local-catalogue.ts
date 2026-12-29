import "server-only";
import { routeGallery } from "../../features/catalog/route-photos";

import { readFile } from "node:fs/promises";
import { headers } from "next/headers";
import { cache } from "react";
import type {
  MarketReference,
  PackageDetail,
  PackageSummary,
} from "../../features/catalog/model";

type Row = {
  summary: PackageSummary;
  detail: Omit<PackageDetail, keyof PackageSummary>;
};

type Snapshot = { rows: Row[]; samples: Record<string, MarketReference> };

function validComparison(ref?: MarketReference) {
  return (
    ref?.currency === "INR" &&
    ref.basis === "per_person" &&
    Number.isSafeInteger(ref.amount_minor) &&
    ref.amount_minor > 0
  );
}

// Per-request only. No snapshot is bundled with the app or served as a public file.
export const localCatalogue = cache(async (): Promise<Snapshot | null> => {
  const path = process.env.AMERICCO_LOCAL_CATALOGUE;
  if (!path) return null;
  const host = (await headers()).get("host");
  if (
    !host ||
    !["127.0.0.1:3100", "localhost:3100", "[::1]:3100"].includes(host)
  )
    return null;
  try {
    const { rows, samples }: Snapshot = JSON.parse(
      await readFile(path, "utf8"),
    );
    if (
      !Array.isArray(rows) ||
      !rows.length ||
      !samples ||
      !Object.values(samples).every(validComparison) ||
      new Set(rows.map((row) => row.summary.slug)).size !== rows.length ||
      rows.some(
        ({ summary, detail }) =>
          summary.source !== "research" ||
          summary.price !== null ||
          !validComparison(summary.indication) ||
          !detail.references?.every(validComparison) ||
          !detail.references?.length,
      )
    ) {
      throw new Error("Invalid catalogue");
    }
    return {
      rows: rows.map(({ summary, detail }) => {
        const photos = routeGallery(summary.slug);
        if (!photos?.length) return { summary, detail };
        return { summary: { ...summary, photo: photos[0]!, photos }, detail };
      }),
      samples,
    };
  } catch {
    console.warn(
      "Local itinerary preview unavailable. Using the published catalogue.",
    );
    return null;
  }
});
