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
      "Plan around school breaks, short transfers and days with room to rest.",
    more: "Share the ages of your children and the time you prefer to spend on the road. We can suggest a route with fewer hotel changes.",
    photo: "valley",
  },
  {
    slug: "honeymoon",
    name: "Honeymoon",
    heading: "Honeymoon journeys",
    short:
      "Find time for two between beach days, city walks and hill country stays.",
    more: "Compare the number of nights in each place. An extra day at one stop can leave more time for a long lunch or an evening walk.",
    photo: "bali",
    interest: "honeymoon",
  },
  {
    slug: "adventure",
    name: "Adventure",
    heading: "Adventure journeys",
    short:
      "Explore active routes through mountains, forests and desert country.",
    more: "Ask about walking distances, altitude and trail conditions for your dates before settling on a route.",
    photo: "alpine",
    interest: "adventure",
  },
  {
    slug: "pilgrimage",
    name: "Pilgrimage",
    heading: "Pilgrimage journeys",
    short:
      "Visit sacred sites along the Ganges or in the hills around Jerusalem.",
    more: "Allow time for prayer, local customs and rest between visits. Tell us which stops are essential to your journey.",
    photo: "israel-nazareth",
    category: "pilgrimage",
  },
  {
    slug: "wildlife",
    name: "Wildlife",
    heading: "Wildlife and safari",
    short: "Explore national parks, forest trails and safari routes.",
    more: "Park seasons, entry permits and morning drives can shape the whole trip. Ask about access for your dates.",
    photo: "kenya",
    interest: "safari-wildlife",
  },
  {
    slug: "beach",
    name: "Beach",
    heading: "Beach holidays",
    short: "Find a stretch of coast for a short break or a longer island stay.",
    more: "Compare beach locations and transfer times, especially when a ferry or domestic flight is part of your route.",
    photo: "krabi",
    style: "beach",
    holidayStyle: "beach",
  },
  {
    slug: "luxury",
    name: "Luxury",
    heading: "Luxury escapes",
    short:
      "Choose a slower stay with time for private visits and special occasions.",
    more: "Tell us which room types, transfers and experiences you would like included in your quote.",
    photo: "dubai",
    interest: "luxury",
  },
  {
    slug: "culture",
    name: "Culture",
    heading: "Culture and heritage",
    short: "Spend time in old quarters, museums, temples and historic towns.",
    more: "Follow a route through the places that interest you most. Ask us to leave time for a market visit or a guided neighbourhood walk.",
    photo: "jaipur",
    style: "culture",
    interest: "culture-heritage",
    holidayStyle: "culture",
  },
  {
    slug: "wellness",
    name: "Wellness",
    heading: "Wellness journeys",
    short: "Make space for quiet mornings and longer stays in one place.",
    more: "Tell us about the pace and activities you prefer. Ask for specific spa treatments or classes when you request a quote.",
    photo: "temple",
  },
  {
    slug: "cruises",
    name: "Cruises",
    heading: "Cruise holidays",
    short: "Ask about a sailing that fits your travel dates.",
    more: "Share your preferred departure port, length of stay and cabin needs so we can check suitable options.",
    photo: "thailand",
  },
  {
    slug: "group",
    name: "Group",
    heading: "Group travel",
    short: "Plan a shared route for friends, family or colleagues.",
    more: "Send your group size, starting city and preferred dates. Include any room sharing or mobility requirements.",
    photo: "islands",
  },
  {
    slug: "solo",
    name: "Solo",
    heading: "Solo travel",
    short: "Build an independent trip around the places you want to explore.",
    more: "Ask about single rooms, local transfers and guided visits for the days you would like company.",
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
  return items.filter((item) => {
    if (
      item.indication &&
      (item.interests?.includes(experience.slug) ||
        (experience.slug === "culture" && item.interests?.includes("heritage")))
    )
      return true;
    if (experience.category && item.categories.includes(experience.category))
      return true;
    if (experience.style && item.style === experience.style) return true;
    if (
      !item.groupTour &&
      item.source !== "research" &&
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
