import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { absolute } from "@/features/destinations/seo";
import { readDirectory, type Card } from "@/features/destinations/model";
import { officeSlug } from "@/features/offices/paths";
import { readFilters } from "@/features/catalog/model";
import { experienceSlugs } from "@/features/experiences/catalog";
import { listPackages, listPublishedPackages } from "@/lib/api/catalog";
import {
  listCities,
  listContinents,
  listCountries,
  listOffices,
} from "@/lib/api/destinations";

// Public preview pages, including entries still in review. The site stays noindex until SEO-01.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const pages = [
    "/",
    "/destinations",
    "/holidays",
    "/packages/israel",
    "/packages/trending",
    "/packages/india",
    "/packages/international",
    "/packages/pilgrimage",
    "/experiences",
    ...experienceSlugs.map((slug) => `/experiences/${slug}`),
    "/flights",
    "/our-offices",
    "/about",
    "/contact",
    "/help",
    "/terms",
    "/customize",
    "/newsletter/unsubscribe",
  ];
  const countries: Card[] = [];
  for (let page = 1; page <= 11; page++) {
    const result = await listCountries({ ...readDirectory({}), page });
    if (result.state !== "ok") break;
    countries.push(...result.data.items);
    if (result.data.offset + result.data.limit >= result.data.total) break;
  }
  const offices = await listOffices();
  const officePages =
    offices.state === "ok"
      ? offices.data
          .map((office) => officeSlug(office.path))
          .filter((slug): slug is string => !!slug)
          .map((slug) => `/our-offices/${slug}`)
      : [];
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
  const packages: string[] = [];
  const released = process.env.AMERICCO_CATALOGUE === "approved";
  const getPage = released ? listPackages : listPublishedPackages;
  for (let page = 1; page <= 84; page++) {
    const result = await getPage({ ...readFilters({}), page });
    if (result.state !== "ok") break;
    packages.push(...result.data.items.map((item) => `/holidays/${item.slug}`));
    if (result.data.offset + result.data.limit >= result.data.total) break;
  }
  const cities: string[] = [];
  for (const country of countries) {
    for (let offset = 0; offset <= 192; offset += 24) {
      const result = await listCities(country.slug, offset);
      if (result.state !== "ok") break;
      cities.push(...result.data.items.map((item) => item.path));
      if (result.data.offset + result.data.limit >= result.data.total) break;
    }
  }
  return [
    ...pages,
    ...officePages,
    ...regions,
    ...countries.map((item) => item.path),
    ...cities,
    ...(released && !cities.includes("/destinations/israel/jerusalem")
      ? ["/destinations/israel/jerusalem"]
      : []),
    ...packages,
  ].map((path) => ({ url: absolute(path) }));
}
