import type { Photograph } from "../home/photography";

export const styleNames = {
  beach: "Beach",
  mountains: "Mountains",
  culture: "Culture",
  city: "City",
} as const;
export type Style = keyof typeof styleNames;

export const categoryNames = {
  israel: "Israel",
  india: "India",
  international: "International",
  pilgrimage: "Pilgrimage",
} as const;
export type Category = keyof typeof categoryNames;

export const lengthNames = {
  "1-4": "1–4 days",
  "5-7": "5–7 days",
  "8-plus": "8+ days",
} as const;
export type Length = keyof typeof lengthNames;
const lengthDays: Record<Length, [number, number | null]> = {
  "1-4": [1, 4],
  "5-7": [5, 7],
  "8-plus": [8, null],
};

const basisNames = {
  per_person: "per person",
  per_room: "per room",
  package_total: "for the package",
} as const;
export type Basis = keyof typeof basisNames;
export type Source = "sample" | "owner" | "fastmytrip" | "research";

export type Photo = { key: Photograph; alt: string };
export type Price = {
  amount_minor: number;
  currency: string;
  basis: Basis;
  valid_until: string;
  verified_at: string;
};
export type PackageSummary = {
  slug: string;
  title: string;
  destination: { name: string; country: string; path: string };
  duration_days: number;
  style: Style;
  stops: string[];
  photo: Photo | null;
  photos: Photo[];
  inclusions: string[];
  price: Price | null;
  source: Source;
  categories: Category[];
  featured: boolean;
};
export type PackageDetail = PackageSummary & {
  overview: string;
  itinerary: { day: number; title: string; description: string | null }[];
  photos: Photo[];
  inclusions: string[];
  exclusions: string[];
};
export type Page<T> = {
  items: T[];
  total: number;
  offset: number;
  limit: number;
  priced?: boolean;
};
export type Result<T> =
  { state: "ok"; data: T } | { state: "missing" } | { state: "unavailable" };

export const collectionIds = [
  "israel",
  "trending",
  "india",
  "international",
  "pilgrimage",
] as const;
export type CollectionId = (typeof collectionIds)[number];
export const sortNames = {
  rank: "Editorial order",
  title: "Title",
  duration: "Duration",
} as const;
export type Sort = keyof typeof sortNames;

export const pageSize = 12;
export const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export function isSlug(value: unknown): value is string {
  return (
    typeof value === "string" && value.length <= 64 && slugPattern.test(value)
  );
}

export type Filters = {
  country: string;
  style: Style | "";
  length: Length | "";
  page: number;
  category?: Category | "";
  q?: string;
  sort?: Sort;
  featured?: boolean;
  minPrice?: number;
  maxPrice?: number;
};
type Params = Record<string, string | string[] | undefined>;

// Unknown or malformed values are dropped rather than sent to the API.
export function readFilters(params: Params): Filters {
  const one = (key: string) => {
    const value = params[key];
    return typeof value === "string" ? value : "";
  };
  const country = one("country");
  const style = one("style");
  const length = one("length");
  const page = Number(one("page") || "1");
  return {
    country: isSlug(country) ? country : "",
    style: Object.hasOwn(styleNames, style) ? (style as Style) : "",
    length: Object.hasOwn(lengthNames, length) ? (length as Length) : "",
    page: Number.isInteger(page) && page >= 1 && page <= 84 ? page : 1,
  };
}

export function filterQuery(filters: Filters): URLSearchParams {
  const query = new URLSearchParams();
  if (filters.country) query.set("country", filters.country);
  if (filters.style) query.set("style", filters.style);
  if (filters.length) query.set("length", filters.length);
  if (filters.page > 1) query.set("page", String(filters.page));
  return query;
}

export function apiQuery(filters: Filters): URLSearchParams {
  const query = new URLSearchParams();
  if (filters.country) query.set("country", filters.country);
  if (filters.style) query.set("style", filters.style);
  if (filters.category) query.set("category", filters.category);
  if (filters.q) query.set("q", filters.q);
  if (filters.featured) query.set("featured", "true");
  if (filters.sort && filters.sort !== "rank") query.set("sort", filters.sort);
  if (filters.length) {
    const [min, max] = lengthDays[filters.length];
    query.set("min_days", String(min));
    if (max) query.set("max_days", String(max));
  }
  if (filters.minPrice) query.set("min_price", String(filters.minPrice));
  if (filters.maxPrice) query.set("max_price", String(filters.maxPrice));
  query.set("limit", String(pageSize));
  query.set("offset", String((filters.page - 1) * pageSize));
  return query;
}

export function formatPrice(price: Price) {
  const amount = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: price.currency,
    maximumFractionDigits: 0,
  }).format(price.amount_minor / 100);
  return `${amount} ${basisNames[price.basis]}`;
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(value));
}

export function plural(count: number, one: string, many = `${one}s`) {
  return `${count} ${count === 1 ? one : many}`;
}

export function durationLabel(days: number) {
  if (!Number.isInteger(days) || days < 1) return "";
  if (days === 1) return "1 day";
  const nights = days - 1;
  return `${days} days · ${nights} ${nights === 1 ? "night" : "nights"}`;
}
