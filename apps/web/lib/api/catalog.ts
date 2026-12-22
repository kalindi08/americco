import "server-only";
import { cache } from "react";
import { isPhotograph } from "../../features/home/photography";
import {
  apiQuery,
  isSlug,
  styleNames,
  type DestinationDetail,
  type DestinationSummary,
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

type Data = Record<string, unknown>;

function record(value: unknown): value is Data {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
function text(value: unknown, max = 200): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= max;
}
function count(value: unknown, max: number): value is number {
  return (
    Number.isSafeInteger(value) &&
    (value as number) >= 0 &&
    (value as number) <= max
  );
}
function texts(value: unknown, max = 60): value is string[] {
  return (
    Array.isArray(value) && value.length <= max && value.every((v) => text(v))
  );
}
function source(value: unknown): value is Source {
  return value === "sample" || value === "owner" || value === "fastmytrip";
}
function instant(value: unknown): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value));
}

// Unknown photo keys are dropped, so only bundled, reviewed files are ever shown.
function photo(value: unknown): Photo | null {
  if (!record(value) || !text(value.key, 64) || !text(value.alt)) return null;
  return isPhotograph(value.key) ? { key: value.key, alt: value.alt } : null;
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

function packageSummary(value: unknown): PackageSummary | null {
  if (!record(value) || !record(value.destination)) return null;
  const { destination } = value;
  const cost = price(value.price);
  if (
    !isSlug(value.slug) ||
    !text(value.title, 120) ||
    !isSlug(destination.slug) ||
    !text(destination.name, 80) ||
    !text(destination.country, 80) ||
    !count(value.duration_days, 60) ||
    value.duration_days === 0 ||
    typeof value.style !== "string" ||
    !Object.hasOwn(styleNames, value.style) ||
    !texts(value.stops) ||
    !source(value.source) ||
    cost === undefined
  )
    return null;
  return {
    slug: value.slug,
    title: value.title,
    destination: {
      slug: destination.slug,
      name: destination.name,
      country: destination.country,
    },
    duration_days: value.duration_days as number,
    style: value.style as Style,
    stops: value.stops,
    photo: photo(value.photo),
    price: cost,
    source: value.source,
  };
}

function destinationSummary(value: unknown): DestinationSummary | null {
  if (
    !record(value) ||
    !isSlug(value.slug) ||
    !text(value.name, 80) ||
    !text(value.country, 80) ||
    !text(value.region, 80) ||
    !text(value.summary) ||
    !count(value.package_count, 1000) ||
    !source(value.source)
  )
    return null;
  return {
    slug: value.slug,
    name: value.name,
    country: value.country,
    region: value.region,
    summary: value.summary,
    photo: photo(value.photo),
    package_count: value.package_count as number,
    source: value.source,
  };
}

function page<T>(
  value: unknown,
  item: (v: unknown) => T | null,
): Page<T> | null {
  if (
    !record(value) ||
    !Array.isArray(value.items) ||
    value.items.length > 24 ||
    !count(value.total, 100000) ||
    !count(value.offset, 1000) ||
    !count(value.limit, 24)
  )
    return null;
  const items = value.items.map(item);
  if (items.some((entry) => entry === null)) return null;
  return {
    items: items as T[],
    total: value.total as number,
    offset: value.offset as number,
    limit: value.limit as number,
  };
}

function result<T>(status: number, data: T | null): Result<T> {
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

export async function listDestinations() {
  const { status, data } = await localApi("/api/v1/destinations");
  return result(status === 404 ? 503 : status, page(data, destinationSummary));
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
      },
    };
  },
);

export const getDestination = cache(
  async (slug: string): Promise<Result<DestinationDetail>> => {
    const { status, data } = await localApi(
      "/api/v1/destinations/{slug}",
      undefined,
      {
        slug,
      },
    );
    const summary = destinationSummary(data);
    if (
      !summary ||
      !record(data) ||
      data.slug !== slug ||
      !text(data.description, 4000) ||
      !Array.isArray(data.packages)
    )
      return result<DestinationDetail>(status, null);
    const packages = data.packages.map(packageSummary);
    if (packages.some((item) => item === null)) return { state: "unavailable" };
    return {
      state: "ok",
      data: {
        ...summary,
        description: data.description,
        packages: packages as PackageSummary[],
      },
    };
  },
);
