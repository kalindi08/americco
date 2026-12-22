import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { absolute } from "@/features/destinations/seo";
import { readDirectory, type Card } from "@/features/destinations/model";
import { listContinents, listCountries } from "@/lib/api/destinations";

// Published pages only. Drafts and entries in review never appear, even in development.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const pages = ["/", "/destinations", "/holidays", "/flights", "/our-offices"];
  const countries: Card[] = [];
  for (let page = 1; page <= 11; page++) {
    const result = await listCountries({ ...readDirectory({}), page });
    if (result.state !== "ok") break;
    countries.push(...result.data.items.filter((item) => !item.review));
    if (result.data.offset + result.data.limit >= result.data.total) break;
  }
  const continents = await listContinents();
  const regions =
    continents.state === "ok"
      ? continents.data.flatMap((group) => [
          ...(group.count > 0 && countries.length ? [group.path] : []),
          ...group.regions
            .filter((region) => region.count > 0 && countries.length)
            .map((region) => region.path),
        ])
      : [];
  return [...pages, ...regions, ...countries.map((item) => item.path)].map(
    (path) => ({ url: absolute(path) }),
  );
}
