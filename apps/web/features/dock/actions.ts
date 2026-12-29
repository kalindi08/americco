"use server";

import { categoryNames, type PackageSummary } from "@/features/catalog/model";
import type { Card } from "@/features/destinations/model";
import { listPackages, previewItems } from "@/lib/api/catalog";
import {
  jerusalemPreview,
  listCategories,
  listFeatured,
  listHolidayCountries,
  searchDestinations,
} from "@/lib/api/destinations";
import { experiences } from "@/features/experiences/catalog";
import type { SearchHit } from "./search-model";

function published<T extends { review: boolean }>(item: T) {
  return !item.review;
}

function placeHit(card: Card): SearchHit {
  const group =
    card.kind === "country"
      ? "Countries"
      : card.kind === "city"
        ? "Cities"
        : "Attractions";
  return {
    id: `${card.kind}-${card.slug}`,
    group,
    title: card.name,
    detail: card.context,
    href: card.path,
    photo: card.photo,
  };
}

function packageHit(item: PackageSummary): SearchHit {
  return {
    id: `package-${item.slug}`,
    group: "Holiday packages",
    title: item.title,
    detail: `${item.destination.name} · ${item.duration_days} days`,
    href: `/holidays/${item.slug}`,
    photo: item.photo,
  };
}

function experienceHit(item: (typeof experiences)[number]): SearchHit {
  return {
    id: `experience-${item.slug}`,
    group: "Experiences",
    title: item.name,
    detail: item.short,
    href: `/experiences/${item.slug}`,
    photo: { key: item.photo, alt: item.name },
  };
}

function packageQuery(q: string) {
  const cleaned = " ".concat(q).replace(/\s+/g, " ").trim();
  if (!cleaned || cleaned.length > 80) return "";
  if ([...cleaned].some((char) => char.charCodeAt(0) < 32)) return "";
  return cleaned;
}

export async function loadDockCatalog() {
  const [featured, categories, countries, preview] = await Promise.all([
    listFeatured(),
    listCategories(),
    listHolidayCountries(),
    previewItems(),
  ]);
  return {
    enquiries: process.env.ENQUIRIES === "enabled",
    featured:
      featured.state === "ok"
        ? featured.data.filter(published).map(placeHit)
        : [],
    categories:
      categories.state === "ok"
        ? categories.data.map((item) => ({
            slug: item.slug,
            name: item.name,
            href: `/destinations?interest=${item.slug}`,
          }))
        : Object.entries(categoryNames).map(([slug, name]) => ({
            slug,
            name,
            href: `/packages/${slug === "israel" ? "israel" : slug}`,
          })),
    places:
      countries.state === "ok"
        ? countries.data.items
            .filter((item) => preview || published(item))
            .map((item) => ({
              value: item.slug,
              label: item.name,
            }))
        : [],
    experiences: experiences.map((item) => ({
      slug: item.slug,
      name: item.name,
      href: `/experiences/${item.slug}`,
    })),
  };
}

export async function searchTravel(raw: string): Promise<{
  state: "ok" | "empty" | "invalid" | "unavailable";
  hits: SearchHit[];
}> {
  const q = packageQuery(raw);
  if (!q) return { state: "invalid", hits: [] };
  const destinationQuery = q.replace(/[0-9]/g, "").trim();
  const [places, packages] = await Promise.all([
    destinationQuery.length >= 2
      ? searchDestinations(destinationQuery)
      : Promise.resolve({
          state: "ok" as const,
          data: { items: [] as Card[] },
        }),
    listPackages({ country: "", style: "", length: "", page: 1, q }, 8),
  ]);
  const needle = q.toLowerCase();
  const experienceHits = experiences
    .filter(
      (item) =>
        item.name.toLowerCase().includes(needle) ||
        item.slug.includes(needle) ||
        item.heading.toLowerCase().includes(needle),
    )
    .map(experienceHit);
  if (
    places.state !== "ok" &&
    packages.state !== "ok" &&
    !experienceHits.length
  )
    return { state: "unavailable", hits: [] };
  const city =
    needle.length >= 2 && "jerusalem".includes(needle)
      ? await jerusalemPreview()
      : null;
  const hits = [
    ...experienceHits,
    ...(city &&
    !(
      places.state === "ok" &&
      places.data.items.some(
        (place) => place.path === city.card.path && published(place),
      )
    )
      ? [placeHit(city.card)]
      : []),
    ...(places.state === "ok"
      ? places.data.items.filter(published).map(placeHit)
      : []),
    ...(packages.state === "ok" ? packages.data.items.map(packageHit) : []),
  ];
  return { state: hits.length ? "ok" : "empty", hits };
}
