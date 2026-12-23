import { isSlug, type PackageSummary, type Photo } from "../catalog/model";

export type Kind = "country" | "city" | "attraction";
export type Card = {
  kind: Kind;
  slug: string;
  name: string;
  path: string;
  context: string;
  summary: string;
  photo: Photo | null;
  categories: string[];
  review: boolean;
};
export type FeaturedCountry = {
  name: string;
  path: string;
  context: string;
  photo: Photo["key"];
  review: boolean;
};
export type Link = { slug: string; name: string; path: string };
export type Category = { slug: string; name: string; summary: string };
export type CategoryCount = Category & { count: number };
export type RegionCount = Link & { summary: string | null; count: number };
export type Continent = Link & { count: number; regions: RegionCount[] };
export type Region = {
  kind: "continent" | "region";
  slug: string;
  name: string;
  summary: string | null;
  continent: Link | null;
  countries: Card[];
};

export const sectionNames = {
  overview: "Overview",
  best_time: "Best time to visit",
  climate: "Climate and seasons",
  culture: "Culture and customs",
  cuisine: "Local cuisine",
  getting_around: "Getting around",
  connectivity: "Connectivity",
  visa: "Visa and entry",
  tips: "Travel tips",
  things_to_do: "Things to do",
  food_and_drink: "Food and drink",
  where_to_stay: "Where to stay",
} as const;
export type Section = keyof typeof sectionNames;

export type GalleryPhoto = Photo & {
  role: "hero" | "gallery";
  caption: string | null;
  creator: string | null;
  licence: string | null;
  source: string;
};
export type Guide = {
  section: Section;
  heading: string | null;
  body: string;
  audience: string | null;
  last_verified_at: string | null;
};
export type Faq = { question: string; answer: string };
export type Itinerary = {
  slug: string;
  title: string;
  summary: string;
  duration_days: number;
  days: { day: number; title: string; description: string | null }[];
};
export type Airport = {
  iata: string;
  name: string;
  city: string | null;
  flights: boolean;
};
export type Reference = {
  kind: string;
  organization: string;
  title: string | null;
  url: string | null;
  checked_on: string;
};
export type Office = {
  country: string;
  iso2: string;
  path: string | null;
  city: string | null;
  name: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  hours: string | null;
  languages: string[];
  contact_verified_at: string | null;
  last_verified_at: string | null;
};
export type Place = {
  slug: string;
  name: string;
  path: string;
  summary: string;
  introduction: string | null;
  review: boolean;
  photo: Photo | null;
  gallery: GalleryPhoto[];
  categories: Category[];
  guides: Guide[];
  faqs: Faq[];
  sources: Reference[];
  seo_title: string | null;
  seo_description: string | null;
  published_at: string | null;
  last_verified_at: string | null;
  updated_at: string;
};
export type Country = Place & {
  iso2: string;
  continent: Link;
  region: Link | null;
  facts: {
    capital: string | null;
    currencies: string[];
    languages: string[];
    time_zones: string[];
  };
  airports: Airport[];
  cities: Card[];
  attractions: Card[];
  itineraries: Itinerary[];
  related: Card[];
  offices: Office[];
  packages: PackageSummary[];
};
export type City = Place & {
  kind: "city" | "area";
  country: Link;
  airports: Airport[];
  attractions: Card[];
  itineraries: Itinerary[];
  related: Card[];
  packages: PackageSummary[];
};
export type Attraction = Place & {
  country: Link;
  city: Link;
  official_url: string | null;
  visitor: {
    opening_hours: string | null;
    entry_fees: string | null;
    verified_at: string;
  } | null;
  nearby: Card[];
};

export const directorySize = 24;
export type Directory = {
  q: string;
  continent: string;
  region: string;
  interest: string;
  page: number;
};
type Params = Record<string, string | string[] | undefined>;
const searchPattern = /^[\p{L}\p{M} .'-]*$/u;

// Unknown or malformed values are dropped rather than sent to the API.
export function readDirectory(params: Params): Directory {
  const one = (key: string) => {
    const value = params[key];
    return typeof value === "string" ? value : "";
  };
  const q = one("q").trim();
  const page = Number(one("page") || "1");
  const slug = (key: string) => (isSlug(one(key)) ? one(key) : "");
  return {
    q: q.length <= 64 && searchPattern.test(q) ? q : "",
    continent: slug("continent"),
    region: slug("region"),
    interest: slug("interest"),
    page: Number.isInteger(page) && page >= 1 && page <= 42 ? page : 1,
  };
}

export function directoryQuery(filters: Directory): URLSearchParams {
  const query = new URLSearchParams();
  for (const key of ["q", "continent", "region", "interest"] as const)
    if (filters[key]) query.set(key, filters[key]);
  if (filters.page > 1) query.set("page", String(filters.page));
  return query;
}

export function directoryHref(filters: Directory) {
  const query = directoryQuery(filters);
  return query.size ? `/destinations?${query}` : "/destinations";
}

export function directoryApiQuery(filters: Directory): URLSearchParams {
  const query = new URLSearchParams();
  if (filters.q) query.set("q", filters.q);
  if (filters.continent) query.set("continent", filters.continent);
  if (filters.region) query.set("region", filters.region);
  if (filters.interest) query.set("category", filters.interest);
  query.set("limit", String(directorySize));
  query.set("offset", String((filters.page - 1) * directorySize));
  return query;
}

export function flightHref(iata: string) {
  return `/flights?to=${iata}`;
}

export function checkedOn(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}
