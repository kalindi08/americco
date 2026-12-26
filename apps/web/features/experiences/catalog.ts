import type { Photograph } from "@/features/home/photography";
import type { Category, PackageSummary, Style } from "@/features/catalog/model";
import type { HolidayStyle } from "@/features/enquiry/model";

export const experienceSlugs = [
  "family",
  "honeymoon",
  "adventure",
  "pilgrimage",
  "wildlife",
  "beach",
  "luxury",
  "culture",
  "wellness",
  "cruises",
  "group",
  "solo",
] as const;

export type ExperienceSlug = (typeof experienceSlugs)[number];

export type ExperienceCopy = {
  slug: ExperienceSlug;
  name: string;
  heading: string;
  short: string;
  more: string;
  photo: Photograph;
  style?: Style;
  category?: Category;
  interest?: string;
  holidayStyle?: HolidayStyle;
};

export const experiences: ExperienceCopy[] = [
  {
    slug: "family",
    name: "Family holidays",
    heading: "Family holidays",
    short:
      "Plan a family trip around published destinations and a customized enquiry.",
    more: "No published holiday currently carries a family tag, so this page does not invent packages or tour counts. Start a customized request and an editor can match a suitable itinerary.",
    photo: "valley",
  },
  {
    slug: "honeymoon",
    name: "Honeymoon",
    heading: "Honeymoon journeys",
    short:
      "Quieter routes for two, matched only when a published destination lists a honeymoon interest.",
    more: "Matches come from published destination interests. Unpublished research stays hidden. If nothing is listed yet, send a customized honeymoon enquiry.",
    photo: "bali",
    interest: "honeymoon",
  },
  {
    slug: "adventure",
    name: "Adventure",
    heading: "Adventure journeys",
    short:
      "Active routes matched from published destination interests, without invented difficulty or prices.",
    more: "Adventure matches use the existing destination interest. Package drafts stay unpublished until an editor approves them.",
    photo: "alpine",
    interest: "adventure",
  },
  {
    slug: "pilgrimage",
    name: "Pilgrimage",
    heading: "Pilgrimage journeys",
    short:
      "Sacred routes appear here only after a pilgrimage package is published.",
    more: "This page reuses the pilgrimage collection. Research drafts stay hidden. If the list is empty, start a customized pilgrimage enquiry.",
    photo: "israel-nazareth",
    category: "pilgrimage",
  },
  {
    slug: "wildlife",
    name: "Wildlife",
    heading: "Wildlife and safari",
    short:
      "Wildlife routes matched from published safari and wildlife destination interests.",
    more: "No safari inventory is invented here. Matches appear only when a published destination carries the wildlife interest and a published package sits in that country.",
    photo: "kenya",
    interest: "safari-wildlife",
  },
  {
    slug: "beach",
    name: "Beach",
    heading: "Beach holidays",
    short: "Coastal packages that already use the beach travel style.",
    more: "Beach matches use the published package style. Prices, ratings and inclusions stay hidden until they are approved.",
    photo: "krabi",
    style: "beach",
    holidayStyle: "beach",
  },
  {
    slug: "luxury",
    name: "Luxury",
    heading: "Luxury escapes",
    short:
      "Longer-stay ideas matched from published destination luxury interests.",
    more: "Luxury is a destination interest, not a fabricated package class. Empty results stay empty until matching content is published.",
    photo: "dubai",
    interest: "luxury",
  },
  {
    slug: "culture",
    name: "Culture",
    heading: "Culture and heritage",
    short:
      "Heritage routes from the culture package style and published culture interests.",
    more: "Culture matches use the existing package style and destination interest. No extra taxonomy was added for this page.",
    photo: "jaipur",
    style: "culture",
    interest: "culture-heritage",
    holidayStyle: "culture",
  },
  {
    slug: "wellness",
    name: "Wellness",
    heading: "Wellness journeys",
    short:
      "Ask for a slower trip. No published package currently carries a wellness tag.",
    more: "This page stays honest when the catalogue has no wellness field. Use the customized enquiry rather than treating a sample holiday as a spa programme.",
    photo: "temple",
  },
  {
    slug: "cruises",
    name: "Cruises",
    heading: "Cruise holidays",
    short:
      "Cruise inventory is not published. Start a customized request if you need a sailing.",
    more: "Americco does not invent cruise departures, cabins or fares. This page stays empty until a published package exists.",
    photo: "thailand",
  },
  {
    slug: "group",
    name: "Group",
    heading: "Group travel",
    short:
      "Plan a shared itinerary through a customized enquiry. No group packages are published yet.",
    more: "Group size and dates belong in the enquiry. This page does not list fabricated departures.",
    photo: "islands",
  },
  {
    slug: "solo",
    name: "Solo",
    heading: "Solo travel",
    short:
      "Independent trips can start from a customized enquiry. No solo packages are tagged yet.",
    more: "Solo travel is not a catalogue field today. The page offers a prefilled customize path instead of invented packages.",
    photo: "mountains",
  },
];

export function isExperienceSlug(value: string): value is ExperienceSlug {
  return (experienceSlugs as readonly string[]).includes(value);
}

export function experienceBySlug(slug: string) {
  return experiences.find((item) => item.slug === slug) ?? null;
}

export function countrySlugFromPath(path: string) {
  return path.split("/")[2] ?? "";
}

export function packagesForExperience(
  items: PackageSummary[],
  experience: ExperienceCopy,
  interestCountries: ReadonlySet<string> = new Set(),
) {
  if (!experience.category && !experience.style && !experience.interest)
    return [];
  return items.filter((item) => {
    if (experience.category && item.categories.includes(experience.category))
      return true;
    if (experience.style && item.style === experience.style) return true;
    if (
      experience.interest &&
      interestCountries.has(countrySlugFromPath(item.destination.path))
    )
      return true;
    return false;
  });
}

export function experienceCustomizeHref(experience: ExperienceCopy) {
  return `/customize?experience=${experience.slug}`;
}
