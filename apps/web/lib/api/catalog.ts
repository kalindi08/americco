import { ownerTours } from "../../features/catalog/owner-tours";
import { routeGallery } from "../../features/catalog/route-photos";
import "server-only";
import { cache } from "react";
import {
  apiQuery,
  categoryNames,
  isSlug,
  styleNames,
  type Category,
  type Filters,
  type PackageDetail,
  type PackageSummary,
  type Page,
  type Photo,
  type Price,
  type Result,
  type Source,
  type Style,
} from "../../features/catalog/model";
import { localCatalogue } from "./local-catalogue";
import { selectLocalPackages } from "../../features/catalog/local-selection";
import { localApi } from "./client";
import {
  count,
  instant,
  photo,
  record,
  sitePath,
  text,
  texts,
} from "./validate";

function source(value: unknown): value is Source {
  return (
    value === "sample" ||
    value === "owner" ||
    value === "fastmytrip" ||
    value === "research"
  );
}

function gallery(value: unknown, fallback: Photo | null): Photo[] | null {
  if (value === undefined) return fallback ? [fallback] : [];
  if (!Array.isArray(value) || value.length > 12) return null;
  return value.map(photo).filter((item) => item !== null);
}

function inclusions(value: unknown): string[] | null {
  if (value === undefined) return [];
  return texts(value, 20) ? value : null;
}

function categories(value: unknown): Category[] | null {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > 4) return null;
  const items = value.map((item) =>
    typeof item === "string" && Object.hasOwn(categoryNames, item)
      ? (item as Category)
      : null,
  );
  return items.some((item) => item === null) ? null : (items as Category[]);
}

function price(value: unknown): Price | null | undefined {
  if (value === null) return null;
  if (
    !record(value) ||
    !Number.isSafeInteger(value.amount_minor) ||
    (value.amount_minor as number) <= 0 ||
    typeof value.currency !== "string" ||
    !/^[A-Z]{3}$/.test(value.currency) ||
    (value.basis !== "per_person" &&
      value.basis !== "per_room" &&
      value.basis !== "package_total") ||
    !instant(value.valid_until) ||
    !instant(value.verified_at)
  )
    return undefined;
  if (Date.parse(value.valid_until) <= Date.now()) return null;
  return {
    amount_minor: value.amount_minor as number,
    currency: value.currency,
    basis: value.basis,
    valid_until: value.valid_until,
    verified_at: value.verified_at,
  };
}

export function packageSummary(value: unknown): PackageSummary | null {
  if (!record(value) || !record(value.destination)) return null;
  const { destination } = value;
  const cost = price(value.price);
  if (
    !isSlug(value.slug) ||
    !text(value.title, 120) ||
    !text(destination.name, 80) ||
    !text(destination.country, 80) ||
    !sitePath(destination.path) ||
    !count(value.duration_days, 60) ||
    value.duration_days === 0 ||
    typeof value.style !== "string" ||
    !Object.hasOwn(styleNames, value.style) ||
    !texts(value.stops) ||
    !source(value.source) ||
    cost === undefined ||
    (value.featured !== undefined && typeof value.featured !== "boolean")
  )
    return null;
  const cover = photo(value.photo);
  const supplied = gallery(value.photos, cover);
  const curated =
    value.source === "research" ? routeGallery(value.slug) : undefined;
  const photos = curated ?? supplied;
  const included = inclusions(value.inclusions);
  const tagged = categories(value.categories);
  if (!supplied || !photos || !included || !tagged) return null;
  return {
    slug: value.slug,
    title: value.title,
    destination: {
      name: destination.name,
      country: destination.country,
      path: destination.path,
    },
    duration_days: value.duration_days as number,
    style: value.style as Style,
    stops: value.stops,
    photo: curated?.[0] ?? cover ?? photos[0] ?? null,
    photos,
    inclusions: included,
    price: cost,
    source: value.source,
    categories: tagged,
    featured: value.featured === true,
  };
}

export function page<T>(
  value: unknown,
  item: (v: unknown) => T | null,
  max = 24,
): Page<T> | null {
  if (
    !record(value) ||
    !Array.isArray(value.items) ||
    value.items.length > max ||
    !count(value.total, 100000) ||
    !count(value.offset, 1000) ||
    !count(value.limit, max) ||
    (value.priced !== undefined && typeof value.priced !== "boolean")
  )
    return null;
  const items = value.items.map(item);
  if (items.some((entry) => entry === null)) return null;
  return {
    items: items as T[],
    total: value.total as number,
    offset: value.offset as number,
    limit: value.limit as number,
    priced: value.priced === true,
  };
}

export function result<T>(status: number, data: T | null): Result<T> {
  if (status === 404) return { state: "missing" };
  return data ? { state: "ok", data } : { state: "unavailable" };
}

export async function listPublishedPackages(filters: Filters, limit?: number) {
  const query = apiQuery(filters);
  if (limit) query.set("limit", String(limit));
  const { status, data } = await localApi("/api/v1/packages", undefined, {
    query,
  });
  return result(status === 404 ? 503 : status, page(data, packageSummary));
}

const initialFilters: Filters = { country: "", style: "", length: "", page: 1 };

const previewCatalogue = cache(async () => {
  const snapshot = await localCatalogue();
  if (!snapshot) return null;
  const { samples } = snapshot;
  const rows = [...ownerTours, ...snapshot.rows];
  const drafts = new Map(rows.map((row) => [row.summary.slug, row]));
  const items = new Map(rows.map(({ summary }) => [summary.slug, summary]));
  // Keep existing published holidays, giving them precedence on slug collisions.
  for (let current = 1; current <= 84; current += 2) {
    const published = await listPublishedPackages(
      { ...initialFilters, page: current },
      24,
    );
    if (published.state !== "ok") break;
    for (const item of published.data.items) {
      drafts.delete(item.slug);
      const indication =
        item.source === "sample" && !item.price
          ? samples[item.slug]
          : undefined;
      items.set(item.slug, indication ? { ...item, indication } : item);
    }
    if (published.data.offset + published.data.limit >= published.data.total)
      break;
  }
  return { drafts, items: [...items.values()], samples };
});

export async function previewItems() {
  return (await previewCatalogue())?.items ?? null;
}

export async function listPackages(
  filters: Filters,
  limit?: number,
): Promise<Result<Page<PackageSummary>>> {
  const items = await previewItems();
  if (!items) return listPublishedPackages(filters, limit);
  return { state: "ok", data: selectLocalPackages(items, filters, limit) };
}

export async function collectionCandidates() {
  const items = await previewItems();
  return listPackages(initialFilters, items?.length ?? 24);
}

export const getPackage = cache(
  async (slug: string): Promise<Result<PackageDetail>> => {
    const preview = await previewCatalogue();
    const row = preview?.drafts.get(slug);
    if (row) return { state: "ok", data: { ...row.summary, ...row.detail } };
    const { status, data } = await localApi(
      "/api/v1/packages/{slug}",
      undefined,
      { slug },
    );
    const summary = packageSummary(data);
    const indication =
      summary?.source === "sample" && !summary.price
        ? preview?.samples[slug]
        : undefined;
    if (
      !summary ||
      !record(data) ||
      data.slug !== slug ||
      !text(data.overview, 4000) ||
      !Array.isArray(data.itinerary) ||
      !Array.isArray(data.photos) ||
      !texts(data.inclusions, 20) ||
      !texts(data.exclusions, 20)
    )
      return result<PackageDetail>(status, null);
    const itinerary = data.itinerary.map((stop) =>
      record(stop) &&
      count(stop.day, 60) &&
      text(stop.title, 120) &&
      (stop.description === null || text(stop.description, 4000))
        ? {
            day: stop.day as number,
            title: stop.title,
            description: stop.description,
            location:
              stop.location === undefined || stop.location === null
                ? null
                : text(stop.location, 80)
                  ? stop.location
                  : null,
            activities: texts(stop.activities, 8) ? stop.activities : [],
            optional_activities: texts(stop.optional_activities, 6)
              ? stop.optional_activities
              : [],
            meals:
              stop.meals === undefined || stop.meals === null
                ? null
                : text(stop.meals, 200)
                  ? stop.meals
                  : null,
            accommodation:
              stop.accommodation === undefined || stop.accommodation === null
                ? null
                : text(stop.accommodation, 200)
                  ? stop.accommodation
                  : null,
          }
        : null,
    );
    if (itinerary.some((stop) => stop === null))
      return { state: "unavailable" };
    const faqs = Array.isArray(data.faqs)
      ? data.faqs.flatMap((item) =>
          record(item) && text(item.question, 200) && text(item.answer, 4000)
            ? [{ question: item.question, answer: item.answer }]
            : [],
        )
      : [];
    return {
      state: "ok",
      data: {
        ...summary,
        ...(indication ? { indication, references: [indication] } : {}),
        overview: data.overview,
        itinerary: itinerary as PackageDetail["itinerary"],
        photos: summary.photos,
        inclusions: data.inclusions,
        exclusions: data.exclusions,
        categories: summary.categories,
        duration_nights:
          data.duration_nights === null || data.duration_nights === undefined
            ? null
            : count(data.duration_nights, 59)
              ? (data.duration_nights as number)
              : null,
        short_description:
          data.short_description === null ||
          data.short_description === undefined
            ? null
            : text(data.short_description, 280)
              ? data.short_description
              : null,
        start_place:
          data.start_place === null || data.start_place === undefined
            ? null
            : text(data.start_place, 80)
              ? data.start_place
              : null,
        end_place:
          data.end_place === null || data.end_place === undefined
            ? null
            : text(data.end_place, 80)
              ? data.end_place
              : null,
        route:
          data.route === null || data.route === undefined
            ? null
            : text(data.route, 4000)
              ? data.route
              : null,
        highlights: texts(data.highlights, 8) ? data.highlights : [],
        interests: texts(data.interests, 6) ? data.interests : [],
        accommodation:
          data.accommodation === null || data.accommodation === undefined
            ? null
            : text(data.accommodation, 4000)
              ? data.accommodation
              : null,
        meals:
          data.meals === null || data.meals === undefined
            ? null
            : text(data.meals, 4000)
              ? data.meals
              : null,
        transport:
          data.transport === null || data.transport === undefined
            ? null
            : text(data.transport, 4000)
              ? data.transport
              : null,
        optional_activities: texts(data.optional_activities, 8)
          ? data.optional_activities
          : [],
        seasonal:
          data.seasonal === null || data.seasonal === undefined
            ? null
            : text(data.seasonal, 4000)
              ? data.seasonal
              : null,
        faqs,
      },
    };
  },
);
