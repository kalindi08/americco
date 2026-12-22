import type { Photograph } from "./photography";

// UX-03 review fixtures only. No identifiers from the booking platform.
export const styles = ["Beach", "Mountains", "Culture", "City"] as const;
export const lengths = ["1–4 days", "5–7 days", "8+ days"] as const;
export type Idea = {
  place: string;
  slug: string;
  placeSlug: string;
  region: string;
  photo: Photograph;
  cover: Photograph;
  title: string;
  days: number;
  style: (typeof styles)[number];
  notes: string;
  stops: string[];
};
export const ideas: Idea[] = [
  {
    place: "Bali",
    slug: "temples-and-terraces-of-bali",
    placeSlug: "indonesia/bali",
    region: "Indonesia",
    photo: "bali",
    cover: "temple",
    title: "Temples & terraces of Bali",
    days: 6,
    style: "Culture",
    notes:
      "Start in Ubud for walks through the rice terraces. Head into the highlands for lakeside temples, then spend your last two days by the sea.",
    stops: ["Ubud", "Bedugul", "Sanur"],
  },
  {
    place: "Dubai",
    slug: "dubai-creek-to-coast",
    placeSlug: "united-arab-emirates/dubai",
    region: "United Arab Emirates",
    photo: "dubai",
    cover: "dubai",
    title: "Dubai, creek to coast",
    days: 4,
    style: "City",
    notes:
      "Cross Dubai Creek by abra, wander the lanes of Al Fahidi and save an evening for a walk along the waterfront.",
    stops: ["Al Fahidi", "Downtown Dubai", "Dubai Marina"],
  },
  {
    place: "Switzerland",
    slug: "swiss-valleys-by-rail",
    placeSlug: "switzerland",
    region: "Europe",
    photo: "switzerland",
    cover: "alpine",
    title: "Swiss valleys by rail",
    days: 8,
    style: "Mountains",
    notes:
      "Follow the railway from the shores of Lake Lucerne to the waterfalls of Lauterbrunnen. Leave a few days for mountain walks in Zermatt.",
    stops: ["Lucerne", "Lauterbrunnen", "Zermatt"],
  },
  {
    place: "Rajasthan",
    slug: "rajasthan-in-colour",
    placeSlug: "india/rajasthan",
    region: "India",
    photo: "jaipur",
    cover: "jaipur",
    title: "Rajasthan in colour",
    days: 7,
    style: "Culture",
    notes:
      "Take in Jaipur’s sandstone façades in the morning light, explore the old city of Jodhpur and finish by Lake Pichola.",
    stops: ["Jaipur", "Jodhpur", "Udaipur"],
  },
  {
    place: "Thailand",
    slug: "island-days-in-krabi",
    placeSlug: "thailand",
    region: "Southeast Asia",
    photo: "thailand",
    cover: "krabi",
    title: "Island days in Krabi",
    days: 5,
    style: "Beach",
    notes:
      "Base yourself in Krabi for a few slow mornings on the shore. Set aside time for Railay’s limestone cliffs and a boat trip around the Phi Phi Islands.",
    stops: ["Ao Nang", "Railay", "Phi Phi Islands"],
  },
  {
    place: "Cappadocia",
    slug: "the-valleys-of-cappadocia",
    placeSlug: "turkiye/cappadocia",
    region: "Türkiye",
    photo: "cappadocia",
    cover: "cappadocia",
    title: "The valleys of Cappadocia",
    days: 4,
    style: "Culture",
    notes:
      "Watch the sky from Göreme at first light, walk between the rock formations of Love Valley and end the day in Uçhisar.",
    stops: ["Göreme", "Love Valley", "Uçhisar"],
  },
];
export const filters = { place: "", style: "", length: "" };
export type Filters = typeof filters;
export function matches(idea: Idea, selection: Filters) {
  const duration =
    idea.days <= 4 ? lengths[0] : idea.days <= 7 ? lengths[1] : lengths[2];
  return (
    (!selection.place || selection.place === idea.place) &&
    (!selection.style || selection.style === idea.style) &&
    (!selection.length || selection.length === duration)
  );
}
export const itineraries = [
  "Thailand",
  "Bali",
  "Switzerland",
  "Rajasthan",
  "Dubai",
  "Cappadocia",
].flatMap((place) => ideas.filter((idea) => idea.place === place));
