import { visitsCountry } from "../../features/catalog/model";
import "server-only";
import { cache } from "react";
import {
  isSlug,
  type PackageSummary,
  type Result,
} from "../../features/catalog/model";
import {
  directoryApiQuery,
  readDirectory,
  sectionNames,
  type Airport,
  type Attraction,
  type Card,
  type Category,
  type CategoryCount,
  type City,
  type Continent,
  type Country,
  type Directory,
  type Faq,
  type GalleryPhoto,
  type Guide,
  type Itinerary,
  type Link,
  type Office,
  type Place,
  type Reference,
  type Region,
  type RegionCount,
} from "../../features/destinations/model";
import { packageSummary, page, result, previewItems } from "./catalog";
import { localApi } from "./client";
import {
  all,
  count,
  instant,
  maybeInstant,
  optional,
  photo,
  record,
  sitePath,
  text,
  texts,
} from "./validate";

const regionPath = /^\/destinations\/region\/[a-z0-9]+(-[a-z0-9]+)*$/;
const httpsUrl = /^https:\/\/[^\s/?#]+(\/\S*)?$/;

function card(value: unknown): Card | null {
  if (
    !record(value) ||
    (value.kind !== "country" &&
      value.kind !== "city" &&
      value.kind !== "attraction") ||
    !isSlug(value.slug) ||
    !text(value.name, 120) ||
    !sitePath(value.path) ||
    !text(value.context, 200) ||
    !text(value.summary) ||
    !texts(value.categories, 10, 64) ||
    typeof value.review !== "boolean"
  )
    return null;
  return {
    kind: value.kind,
    slug: value.slug,
    name: value.name,
    path: value.path,
    context: value.context,
    summary: value.summary,
    photo: photo(value.photo),
    categories: value.categories,
    review: value.review,
  };
}

function link(value: unknown, region = false): Link | null {
  if (
    !record(value) ||
    !isSlug(value.slug) ||
    !text(value.name, 120) ||
    !(region
      ? typeof value.path === "string" && regionPath.test(value.path)
      : sitePath(value.path))
  )
    return null;
  return { slug: value.slug, name: value.name, path: value.path as string };
}

function category(value: unknown): Category | null {
  if (
    !record(value) ||
    !isSlug(value.slug) ||
    !text(value.name, 80) ||
    !text(value.summary)
  )
    return null;
  return { slug: value.slug, name: value.name, summary: value.summary };
}

function galleryPhoto(value: unknown): GalleryPhoto | null | undefined {
  if (
    !record(value) ||
    (value.role !== "hero" && value.role !== "gallery") ||
    !optional(value.caption) ||
    !optional(value.creator) ||
    !optional(value.licence) ||
    !text(value.source)
  )
    return undefined;
  const picture = photo(value);
  if (!picture) return null;
  return {
    ...picture,
    role: value.role,
    caption: value.caption,
    creator: value.creator,
    licence: value.licence,
    source: value.source,
  };
}

function guide(value: unknown): Guide | null {
  if (
    !record(value) ||
    typeof value.section !== "string" ||
    !Object.hasOwn(sectionNames, value.section) ||
    !optional(value.heading, 120) ||
    !text(value.body, 8000) ||
    !optional(value.audience, 120) ||
    !maybeInstant(value.last_verified_at)
  )
    return null;
  return {
    section: value.section as Guide["section"],
    heading: value.heading,
    body: value.body,
    audience: value.audience,
    last_verified_at: value.last_verified_at,
  };
}

function faq(value: unknown): Faq | null {
  if (!record(value) || !text(value.question) || !text(value.answer, 4000))
    return null;
  return { question: value.question, answer: value.answer };
}

function itinerary(value: unknown): Itinerary | null {
  if (
    !record(value) ||
    !isSlug(value.slug) ||
    !text(value.title, 120) ||
    !text(value.summary) ||
    !count(value.duration_days, 60)
  )
    return null;
  const days = all(
    value.days,
    (day) =>
      record(day) &&
      count(day.day, 60) &&
      text(day.title, 120) &&
      optional(day.description, 4000)
        ? {
            day: day.day as number,
            title: day.title,
            description: day.description,
          }
        : null,
    60,
  );
  if (!days) return null;
  return {
    slug: value.slug,
    title: value.title,
    summary: value.summary,
    duration_days: value.duration_days as number,
    days,
  };
}

function airport(value: unknown): Airport | null {
  if (
    !record(value) ||
    typeof value.iata !== "string" ||
    !/^[A-Z]{3}$/.test(value.iata) ||
    !text(value.name, 120) ||
    !optional(value.city, 80) ||
    typeof value.flights !== "boolean"
  )
    return null;
  return {
    iata: value.iata,
    name: value.name,
    city: value.city,
    flights: value.flights,
  };
}

function reference(value: unknown): Reference | null {
  if (
    !record(value) ||
    !text(value.kind, 24) ||
    !text(value.organization, 120) ||
    !optional(value.title) ||
    !(
      value.url === null ||
      (typeof value.url === "string" && httpsUrl.test(value.url))
    ) ||
    !instant(value.checked_on)
  )
    return null;
  return {
    kind: value.kind,
    organization: value.organization,
    title: value.title,
    url: value.url as string | null,
    checked_on: value.checked_on,
  };
}

function office(value: unknown): Office | null {
  if (
    !record(value) ||
    value.operator !== "FastMyTrip" ||
    !text(value.country, 80) ||
    typeof value.iso2 !== "string" ||
    !/^[A-Z]{2}$/.test(value.iso2) ||
    !(value.path === null || sitePath(value.path)) ||
    !optional(value.city, 80) ||
    !optional(value.name, 120) ||
    !optional(value.address, 400) ||
    !optional(value.phone, 32) ||
    !optional(value.email, 254) ||
    !optional(value.hours, 400) ||
    !texts(value.languages, 16, 40) ||
    !maybeInstant(value.contact_verified_at) ||
    !maybeInstant(value.last_verified_at)
  )
    return null;
  return {
    country: value.country,
    iso2: value.iso2,
    path: value.path as string | null,
    city: value.city,
    name: value.name,
    address: value.address,
    phone: value.phone,
    email: value.email,
    hours: value.hours,
    languages: value.languages,
    contact_verified_at: value.contact_verified_at,
    last_verified_at: value.last_verified_at,
  };
}

function place(value: unknown, path: string): Place | null {
  if (
    !record(value) ||
    !isSlug(value.slug) ||
    !text(value.name, 120) ||
    value.path !== path ||
    !text(value.summary) ||
    !optional(value.introduction, 8000) ||
    typeof value.review !== "boolean" ||
    !Array.isArray(value.gallery) ||
    !optional(value.seo_title, 70) ||
    !optional(value.seo_description, 160) ||
    !maybeInstant(value.published_at) ||
    !maybeInstant(value.last_verified_at) ||
    !instant(value.updated_at)
  )
    return null;
  const pictures = value.gallery.slice(0, 24).map(galleryPhoto);
  const categories = all(value.categories, category, 12);
  const guides = all(value.guides, guide, 12);
  const faqs = all(value.faqs, faq, 20);
  const sources = all(value.sources, reference, 20);
  if (
    pictures.includes(undefined) ||
    !categories ||
    !guides ||
    !faqs ||
    !sources
  )
    return null;
  return {
    slug: value.slug,
    name: value.name,
    path: value.path,
    summary: value.summary,
    introduction: value.introduction,
    review: value.review,
    photo: photo(value.photo),
    gallery: pictures.filter((item): item is GalleryPhoto => !!item),
    categories,
    guides,
    faqs,
    sources,
    seo_title: value.seo_title,
    seo_description: value.seo_description,
    published_at: value.published_at,
    last_verified_at: value.last_verified_at,
    updated_at: value.updated_at,
  };
}

function shared(value: Record<string, unknown>) {
  return {
    airports: all(value.airports, airport, 24),
    itineraries: all(value.itineraries, itinerary, 6),
    packages: all<PackageSummary>(value.packages, packageSummary, 24),
  };
}

export async function listCountries(filters: Directory) {
  const { status, data } = await localApi(
    "/api/v1/destinations/countries",
    undefined,
    { query: directoryApiQuery(filters) },
  );
  return result(status === 404 ? 503 : status, page(data, card));
}

// One missing directory page must not erase the countries already available to the form.
export async function customizeCountries() {
  const countries = new Map<string, Card>();
  for (let page = 1; page <= 12; page++) {
    const result = await listCountries({ ...readDirectory({}), page });
    if (result.state !== "ok") {
      const holidays = await listHolidayCountries();
      if (holidays.state === "ok") {
        for (const country of holidays.data.items)
          if (!countries.has(country.slug))
            countries.set(country.slug, country);
      }
      if (!countries.size) return { state: "unavailable" as const };
      break;
    }
    for (const country of result.data.items)
      countries.set(country.slug, country);
    if (result.data.offset + result.data.limit >= result.data.total)
      return {
        state: "ok" as const,
        data: [...countries.values()],
        partial: false,
      };
  }
  return {
    state: "ok" as const,
    data: [...countries.values()].sort((a, b) => a.name.localeCompare(b.name)),
    partial: true,
  };
}

export async function listCities(country: string, offset = 0) {
  const query = new URLSearchParams({
    offset: String(offset),
    limit: "24",
  });
  const { status, data } = await localApi(
    "/api/v1/destinations/countries/{country}/cities",
    undefined,
    { params: { country }, query },
  );
  return result(status === 404 ? 404 : status, page(data, card));
}

// A real city record takes precedence over this local itinerary-based entry.
export const jerusalemPreview = cache(async () => {
  const items = await previewItems();
  if (!items) return null;
  const packages = items.filter(
    (item) =>
      (item.groupTour || item.indication) &&
      item.destination.path.split("/")[2] === "israel" &&
      (item.stops.includes("Jerusalem") ||
        item.destination.name === "Jerusalem" ||
        item.title.includes("Jerusalem")),
  );
  const oldCity = packages.find(
    (item) => item.slug === "jerusalem-old-city-draft",
  );
  if (!oldCity?.indication) return null;
  const card: Card = {
    kind: "city",
    name: "Jerusalem",
    slug: "jerusalem",
    path: "/destinations/israel/jerusalem",
    context: "Israel",
    summary:
      "Walk the Old City quarters, look across the rooftops from the Mount of Olives and spend a day in Jerusalem’s museums.",
    photo: oldCity.photo,
    review: true,
    categories: [],
  };
  const city: City = {
    ...card,
    kind: "city",
    categories: [],
    country: { name: "Israel", slug: "israel", path: "/destinations/israel" },
    packages,
    introduction: null,
    airports: [],
    attractions: [],
    itineraries: [],
    related: [],
    gallery: [],
    guides: [],
    faqs: [],
    sources: [],
    seo_title: null,
    seo_description: null,
    published_at: null,
    last_verified_at: null,
    updated_at: oldCity.indication.checked_at,
  };
  return { card, city };
});

async function placePackages(
  published: PackageSummary[],
  country: string,
  city?: string,
) {
  const items = await previewItems();
  if (!items) return published;
  const matching = items.filter(
    (item) =>
      (item.groupTour || (item.source === "research" && item.indication)) &&
      visitsCountry(item, country) &&
      (!city || item.stops.includes(city) || item.destination.name === city),
  );
  const priced = published.map(
    (item) =>
      items.find(
        (local) => local.slug === item.slug && local.source === "sample",
      ) ?? item,
  );
  return [...matching.slice(0, 6), ...priced];
}

export async function listHolidayCountries() {
  const items = await previewItems();
  if (items) {
    const countries = new Map<string, Card>();
    for (const { destination, photo, source, groupTour } of items) {
      if (groupTour) continue;
      const slug = destination.path.split("/")[2];
      if (slug && (!countries.has(slug) || source !== "research"))
        countries.set(slug, {
          kind: "country",
          slug,
          name: destination.country,
          path: "/destinations/" + slug,
          context: "",
          summary: "",
          photo,
          categories: [],
          review: source === "research",
        });
    }
    if (
      items.some((item) => item.groupTour?.countries.includes("palestine")) &&
      !countries.has("palestine")
    ) {
      countries.set("palestine", {
        kind: "country",
        slug: "palestine",
        name: "Palestine",
        path: "/destinations/palestine",
        context: "",
        summary: "",
        photo: null,
        categories: [],
        review: true,
      });
    }
    const options = [...countries.values()].sort((a, b) =>
      a.name.localeCompare(b.name, "en"),
    );
    return result(200, {
      items: options,
      offset: 0,
      limit: options.length,
      total: options.length,
    });
  }
  const query = new URLSearchParams({ holidays: "true", limit: "24" });
  const { status, data } = await localApi(
    "/api/v1/destinations/countries",
    undefined,
    { query },
  );
  return result(status === 404 ? 503 : status, page(data, card));
}

export async function listContinents(): Promise<Result<Continent[]>> {
  const { status, data } = await localApi("/api/v1/destinations/regions");
  const regionCount = (value: unknown): RegionCount | null => {
    const base = link(value, true);
    return base &&
      record(value) &&
      optional(value.summary) &&
      count(value.count, 1000)
      ? { ...base, summary: value.summary, count: value.count as number }
      : null;
  };
  const continents = all(
    data,
    (value) => {
      const base = link(value, true);
      const regions = record(value)
        ? all(value.regions, regionCount, 50)
        : null;
      return base && regions && record(value) && count(value.count, 1000)
        ? { ...base, count: value.count as number, regions }
        : null;
    },
    10,
  );
  return result(status === 404 ? 503 : status, continents);
}

export async function listCategories(): Promise<Result<CategoryCount[]>> {
  const { status, data } = await localApi("/api/v1/destinations/categories");
  const categories = all(
    data,
    (value) => {
      const base = category(value);
      return base && record(value) && count(value.count, 1000)
        ? { ...base, count: value.count as number }
        : null;
    },
    30,
  );
  return result(status === 404 ? 503 : status, categories);
}

export async function listFeatured(): Promise<Result<Card[]>> {
  const { status, data } = await localApi("/api/v1/destinations/featured");
  return result(status === 404 ? 503 : status, all(data, card, 12));
}

const searchTerm = /^[\p{L}\p{M} .'-]{2,64}$/u;

export async function searchDestinations(q: string) {
  if (!searchTerm.test(q))
    return {
      state: "ok" as const,
      data: { items: [], total: 0, offset: 0, limit: 12, priced: false },
    };
  const query = new URLSearchParams({ q, limit: "12" });
  const { status, data } = await localApi(
    "/api/v1/destinations/search",
    undefined,
    { query },
  );
  return result(status === 404 ? 503 : status, page(data, card, 12));
}

export async function listOffices(): Promise<Result<Office[]>> {
  const { status, data } = await localApi("/api/v1/offices");
  return result(status === 404 ? 503 : status, all(data, office, 50));
}

export const getRegion = cache(
  async (slug: string): Promise<Result<Region>> => {
    const { status, data } = await localApi(
      "/api/v1/destinations/regions/{slug}",
      undefined,
      { slug },
    );
    if (!record(data) || data.slug !== slug)
      return result<Region>(status, null);
    const countries = all(data.countries, card, 250);
    const continent =
      data.continent === null ? null : link(data.continent, true);
    if (
      (data.kind !== "continent" && data.kind !== "region") ||
      !text(data.name, 80) ||
      !optional(data.summary) ||
      !countries ||
      (data.continent !== null && !continent)
    )
      return { state: "unavailable" };
    return {
      state: "ok",
      data: {
        kind: data.kind,
        slug,
        name: data.name,
        summary: data.summary,
        continent,
        countries,
      },
    };
  },
);

export const getCountry = cache(
  async (slug: string): Promise<Result<Country>> => {
    const { status, data } = await localApi(
      "/api/v1/destinations/countries/{country}",
      undefined,
      { params: { country: slug } },
    );
    const base = place(data, `/destinations/${slug}`);
    if (!base || !record(data) || !record(data.facts))
      return result<Country>(status, null);
    const { facts } = data;
    const { airports, itineraries, packages } = shared(data);
    const continent = link(data.continent, true);
    const region = data.region === null ? null : link(data.region, true);
    const cities = all(data.cities, card, 48);
    if (
      cities &&
      slug === "israel" &&
      !cities.some((city) => city.slug === "jerusalem")
    ) {
      const preview = await jerusalemPreview();
      if (preview) cities.unshift(preview.card);
    }
    const attractions = all(data.attractions, card, 12);
    const related = all(data.related, card, 4);
    const offices = all(data.offices, office, 50);
    if (
      typeof data.iso2 !== "string" ||
      !/^[A-Z]{2}$/.test(data.iso2) ||
      !continent ||
      (data.region !== null && !region) ||
      !optional(facts.capital, 80) ||
      !texts(facts.currencies, 4, 3) ||
      !texts(facts.languages, 16, 40) ||
      !texts(facts.time_zones, 12, 40) ||
      !airports ||
      !itineraries ||
      !packages ||
      !cities ||
      !attractions ||
      !related ||
      !offices
    )
      return { state: "unavailable" };
    return {
      state: "ok",
      data: {
        ...base,
        iso2: data.iso2,
        continent,
        region,
        facts: {
          capital: facts.capital,
          currencies: facts.currencies,
          languages: facts.languages,
          time_zones: facts.time_zones,
        },
        airports,
        cities,
        attractions,
        itineraries,
        related,
        offices,
        packages: await placePackages(packages, slug),
      },
    };
  },
);

export const getCity = cache(
  async (country: string, slug: string): Promise<Result<City>> => {
    const { status, data } = await localApi(
      "/api/v1/destinations/countries/{country}/cities/{city}",
      undefined,
      { params: { country, city: slug } },
    );
    if (
      [404, 408, 429, 502, 503, 504].includes(status) &&
      country === "israel" &&
      slug === "jerusalem"
    ) {
      const preview = await jerusalemPreview();
      if (preview) return { state: "ok", data: preview.city };
    }
    const base = place(data, `/destinations/${country}/${slug}`);
    if (!base || !record(data)) return result<City>(status, null);
    const { airports, itineraries, packages } = shared(data);
    const parent = link(data.country);
    const attractions = all(data.attractions, card, 48);
    const related = all(data.related, card, 4);
    if (
      (data.kind !== "city" && data.kind !== "area") ||
      !parent ||
      !airports ||
      !itineraries ||
      !packages ||
      !attractions ||
      !related
    )
      return { state: "unavailable" };
    return {
      state: "ok",
      data: {
        ...base,
        kind: data.kind,
        country: parent,
        airports,
        attractions,
        itineraries,
        related,
        packages: await placePackages(packages, country, base.name),
      },
    };
  },
);

export const getAttraction = cache(
  async (
    country: string,
    city: string,
    slug: string,
  ): Promise<Result<Attraction>> => {
    const { status, data } = await localApi(
      "/api/v1/destinations/countries/{country}/cities/{city}/attractions/{attraction}",
      undefined,
      { params: { country, city, attraction: slug } },
    );
    const base = place(data, `/destinations/${country}/${city}/${slug}`);
    if (!base || !record(data)) return result<Attraction>(status, null);
    const countryLink = link(data.country);
    const cityLink = link(data.city);
    const nearby = all(data.nearby, card, 4);
    const visitor = data.visitor;
    const visitorOk =
      visitor === null ||
      (record(visitor) &&
        optional(visitor.opening_hours, 2000) &&
        optional(visitor.entry_fees, 2000) &&
        instant(visitor.verified_at));
    if (
      !countryLink ||
      !cityLink ||
      !nearby ||
      !visitorOk ||
      !(
        data.official_url === null ||
        (typeof data.official_url === "string" &&
          httpsUrl.test(data.official_url))
      )
    )
      return { state: "unavailable" };
    return {
      state: "ok",
      data: {
        ...base,
        country: countryLink,
        city: cityLink,
        official_url: data.official_url as string | null,
        visitor: visitor === null ? null : (visitor as Attraction["visitor"]),
        nearby,
      },
    };
  },
);
