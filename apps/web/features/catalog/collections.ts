import type { Photograph } from "../home/photography";
import {
  categoryNames,
  collectionIds,
  isSlug,
  lengthNames,
  sortNames,
  styleNames,
  type Category,
  type CollectionId,
  type Filters,
  type Length,
  type PackageSummary,
  type Sort,
  type Style,
} from "./model";

export type CollectionCopy = {
  id: CollectionId;
  heading: string;
  listingTitle: string;
  short: string;
  more: string;
  photo: Photograph;
  enquire: string;
  viewAll: string;
};

export const collections: CollectionCopy[] = [
  {
    id: "israel",
    heading: "Israel tour packages",
    listingTitle: "Israel tour packages",
    short:
      "Explore Jerusalem’s Old City, the Galilee lakeshore and the desert paths above the Dead Sea.",
    more: "Allow a few days for the markets and museums of Jerusalem. For a longer trip, add the coastal towns of Jaffa and Acre or head north to Nazareth. Check current travel advice before choosing dates.",
    photo: "israel-jerusalem",
    enquire: "/customize?destination=israel",
    viewAll: "/packages/israel",
  },
  {
    id: "trending",
    heading: "Featured journeys",
    listingTitle: "Featured journeys",
    short: "A selection of city breaks, coastal stays and longer journeys.",
    more: "Compare the daily routes, time on the road and free afternoons to find a trip that fits your pace.",
    photo: "jaipur",
    enquire: "/customize",
    viewAll: "/packages/trending",
  },
  {
    id: "india",
    heading: "India tour packages",
    listingTitle: "India tour packages",
    short:
      "From the forts of Rajasthan to the Kerala backwaters, find a route that fits your time away.",
    more: "A few days can take you through the lanes of Jaipur or along the Goan coast. Allow more time for trips that combine hill towns, temple visits and long stretches by road.",
    photo: "jaipur",
    enquire: "/customize?destination=india",
    viewAll: "/packages/india",
  },
  {
    id: "international",
    heading: "International tour packages",
    listingTitle: "International tour packages",
    short: "Plan a city stay, an island break or a journey across borders.",
    more: "Start with the places you most want to see. Ask us about travel between stops, entry requirements and extra nights along the way.",
    photo: "dubai",
    enquire: "/customize",
    viewAll: "/packages/international",
  },
  {
    id: "pilgrimage",
    heading: "Pilgrimage tour packages",
    listingTitle: "Pilgrimage tour packages",
    short:
      "Explore sacred places from the banks of the Ganges to the hills of Jerusalem.",
    more: "Tell us which sites matter most to you and how far you prefer to walk each day. We can help you plan around service times and rest days.",
    photo: "israel-nazareth",
    enquire: "/customize",
    viewAll: "/packages/pilgrimage",
  },
];

export function isCollectionId(value: string): value is CollectionId {
  return (collectionIds as readonly string[]).includes(value);
}

export function collectionById(id: CollectionId) {
  return collections.find((item) => item.id === id)!;
}

export function packagesForCollection(
  items: PackageSummary[],
  id: CollectionId,
): PackageSummary[] {
  if (id === "trending") {
    const featured = items.filter((item) => item.featured);
    return featured.length ? featured : items;
  }
  return items.filter((item) => item.categories.includes(id));
}

export function collectionFilters(id: CollectionId): Filters {
  return {
    country: "",
    style: "",
    length: "",
    page: 1,
    category: id === "trending" ? "" : (id as Category),
    featured: id === "trending",
  };
}

type Params = Record<string, string | string[] | undefined>;

export type CollectionFilters = Filters & {
  month?: string;
  adults?: number;
  collection: CollectionId;
  q: string;
  sort: Sort;
};

export function readCollectionFilters(
  collection: CollectionId,
  params: Params,
): CollectionFilters {
  const one = (key: string) => {
    const value = params[key];
    return typeof value === "string" ? value : "";
  };
  const country = one("country");
  const style = one("style");
  const length = one("length");
  const sort = one("sort");
  const q = one("q").replace(/\s+/g, " ").trim().slice(0, 80);
  const page = Number(one("page") || "1");
  const minPrice = Number(one("min_price"));
  const maxPrice = Number(one("max_price"));
  return {
    collection,
    month: /^\d{4}-(0[1-9]|1[012])$/.test(one("month"))
      ? one("month")
      : undefined,
    adults: /^[1-9]$/.test(one("adults")) ? Number(one("adults")) : undefined,
    country: isSlug(country) ? country : "",
    style: Object.hasOwn(styleNames, style) ? (style as Style) : "",
    length: Object.hasOwn(lengthNames, length) ? (length as Length) : "",
    page: Number.isInteger(page) && page >= 1 && page <= 84 ? page : 1,
    q: q && !/[\u0000-\u001f]/.test(q) ? q : "",
    sort: Object.hasOwn(sortNames, sort) ? (sort as Sort) : "rank",
    category: collection === "trending" ? "" : collection,
    featured: collection === "trending",
    minPrice:
      Number.isInteger(minPrice) && minPrice > 0 && minPrice <= 10 ** 12
        ? minPrice
        : undefined,
    maxPrice:
      Number.isInteger(maxPrice) && maxPrice > 0 && maxPrice <= 10 ** 12
        ? maxPrice
        : undefined,
  };
}

export function collectionQuery(filters: CollectionFilters): URLSearchParams {
  const query = new URLSearchParams();
  if (filters.q) query.set("q", filters.q);
  if (filters.country) query.set("country", filters.country);
  if (filters.style) query.set("style", filters.style);
  if (filters.length) query.set("length", filters.length);
  if (filters.sort !== "rank") query.set("sort", filters.sort);
  if (filters.minPrice) query.set("min_price", String(filters.minPrice));
  if (filters.maxPrice) query.set("max_price", String(filters.maxPrice));
  if (filters.month) query.set("month", filters.month);
  if (filters.adults) query.set("adults", String(filters.adults));
  if (filters.page > 1) query.set("page", String(filters.page));
  return query;
}

export function collectionHref(filters: CollectionFilters) {
  const query = collectionQuery(filters);
  const path = `/packages/${filters.collection}`;
  return query.size ? `${path}?${query}` : path;
}

export const collectionCategoryNames = categoryNames;
