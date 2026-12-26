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
  const photos = gallery(value.photos, cover);
  const included = inclusions(value.inclusions);
  const tagged = categories(value.categories);
  if (!photos || !included || !tagged) return null;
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
    photo: cover ?? photos[0] ?? null,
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

export async function listPackages(filters: Filters, limit?: number) {
  const query = apiQuery(filters);
  if (limit) query.set("limit", String(limit));
  const { status, data } = await localApi("/api/v1/packages", undefined, {
    query,
  });
  return result(status === 404 ? 503 : status, page(data, packageSummary));
}

export const getPackage = cache(
  async (slug: string): Promise<Result<PackageDetail>> => {
    const { status, data } = await localApi(
      "/api/v1/packages/{slug}",
      undefined,
      { slug },
    );
    const summary = packageSummary(data);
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
          }
        : null,
    );
    if (itinerary.some((stop) => stop === null))
      return { state: "unavailable" };
    return {
      state: "ok",
      data: {
        ...summary,
        overview: data.overview,
        itinerary: itinerary as PackageDetail["itinerary"],
        photos: data.photos.map(photo).filter((item) => item !== null),
        inclusions: data.inclusions,
        exclusions: data.exclusions,
        categories: summary.categories,
      },
    };
  },
);
