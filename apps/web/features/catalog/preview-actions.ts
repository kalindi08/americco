"use server";

import { isSlug, type Result, type PackageDetail } from "./model";
import { getPackage } from "@/lib/api/catalog";

export async function loadPackagePreview(
  slug: string,
): Promise<Result<PackageDetail> & { enquiries: boolean }> {
  const enquiries = process.env.ENQUIRIES === "enabled";
  if (!isSlug(slug)) return { state: "missing", enquiries };
  const result = await getPackage(slug);
  return { ...result, enquiries };
}
