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
      "City, coast and desert routes in Israel, shown only after a package is published.",
    more: "Jerusalem, the Galilee, the Mediterranean coast and the Dead Sea each need different days on the ground. Entry rules and local conditions change, so unpublished research stays in review. If no itinerary is listed yet, start a customized Israel enquiry rather than treating a draft as bookable.",
    photo: "israel-jerusalem",
    enquire: "/customize?destination=israel",
    viewAll: "/packages/israel",
  },
  {
    id: "trending",
    heading: "Featured journeys",
    listingTitle: "Featured journeys",
    short:
      "Editorially selected published itineraries. There is no verified trend ranking yet.",
    more: "This collection uses the catalogue featured flag and editorial order. It is not a popularity chart, a bestseller list or a live demand signal. Sample holidays remain labelled examples with no prices.",
    photo: "jaipur",
    enquire: "/customize",
    viewAll: "/packages/trending",
  },
  {
    id: "india",
    heading: "India tour packages",
    listingTitle: "India tour packages",
    short:
      "Published journeys across Indian states and regions, starting with the current catalogue.",
    more: "India itineraries can sit in more than one collection when the same package is also international or pilgrimage. Filters stay on the listing page. Unpublished drafts never appear here.",
    photo: "jaipur",
    enquire: "/customize?destination=india",
    viewAll: "/packages/india",
  },
  {
    id: "international",
    heading: "International tour packages",
    listingTitle: "International tour packages",
    short:
      "Published itineraries beyond India that Americco currently lists in the catalogue.",
    more: "Worldwide enquiry coverage excludes Pakistan and North Korea. A destination without a published package can still be requested as a customized trip. Do not treat sample itineraries as confirmed departures.",
    photo: "dubai",
    enquire: "/customize",
    viewAll: "/packages/international",
  },
  {
    id: "pilgrimage",
    heading: "Pilgrimage tour packages",
    listingTitle: "Pilgrimage tour packages",
    short:
      "Sacred journeys appear here only after editorial review and publication.",
    more: "Pilgrimage packages may also belong to Israel, India or international collections. Imagery stays with the published itinerary. Until a route is approved, request a customized pilgrimage rather than opening a draft.",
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
  if (filters.page > 1) query.set("page", String(filters.page));
  return query;
}

export function collectionHref(filters: CollectionFilters) {
  const query = collectionQuery(filters);
  const path = `/packages/${filters.collection}`;
  return query.size ? `${path}?${query}` : path;
}

export const collectionCategoryNames = categoryNames;
