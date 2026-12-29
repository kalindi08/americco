import "server-only";
import { routeGallery } from "../../features/catalog/route-photos";

import { join } from "node:path";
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

// The release is an explicit, display-only export, separate from any private
// development override. Never accept a file path or release switch from a request.
export const localCatalogue = cache(async (): Promise<Snapshot | null> => {
  const released = process.env.AMERICCO_CATALOGUE === "approved";
  let path: string;
  if (released) {
    path = join(process.cwd(), "content", "approved-catalogue.json");
  } else {
    const override = process.env.AMERICCO_LOCAL_CATALOGUE;
    if (process.env.APP_ENV === "production" || !override) return null;
    const host = (await headers()).get("host");
    if (
      !host ||
      !["127.0.0.1:3100", "localhost:3100", "[::1]:3100"].includes(host)
    )
      return null;
    path = override;
  }
  try {
    const { rows, samples }: Snapshot = JSON.parse(
      await readFile(path, "utf8"),
    );
    if (
      !Array.isArray(rows) ||
      !rows.length ||
      (released &&
        (rows.length !== 200 || Object.keys(samples ?? {}).length !== 6)) ||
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
  } catch (error) {
    if (released) throw error;
    console.warn(
      "Local itinerary preview unavailable. Using the published catalogue.",
    );
    return null;
  }
});
