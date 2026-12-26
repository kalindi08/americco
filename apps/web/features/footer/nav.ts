import type { PackageSummary } from "../catalog/model";
import type { CategoryCount, Office } from "../destinations/model";
import { officeSlug } from "../offices/paths";

export type FooterLink = { name: string; href: string };
export type FooterColumn = { id: string; title: string; links: FooterLink[] };
export type PresenceCard = {
  slug: string;
  name: string;
  href: string;
  photo: string;
};

export type FooterNav = {
  columns: FooterColumn[];
  presence: PresenceCard[];
};

const indiaPriority = [
  "Rajasthan",
  "Kerala",
  "Kashmir",
  "Goa",
  "Uttarakhand",
  "Himachal Pradesh",
  "Golden Triangle",
] as const;

const internationalPriority = [
  { name: "Israel", href: "/packages/israel", match: ["israel"] },
  { name: "Singapore", href: "/destinations/singapore", match: ["singapore"] },
  { name: "Vietnam", href: "/destinations/vietnam", match: ["vietnam"] },
  { name: "Indonesia", href: "/destinations/indonesia", match: ["indonesia"] },
  { name: "Thailand", href: "/destinations/thailand", match: ["thailand"] },
  { name: "Maldives", href: "/destinations/maldives", match: ["maldives"] },
  {
    name: "Europe",
    href: "/destinations?continent=europe",
    match: ["switzerland", "france", "italy", "greece"],
  },
] as const;

const experienceLinks: FooterLink[] = [
  { name: "Honeymoon", href: "/experiences/honeymoon" },
  { name: "Family holidays", href: "/experiences/family" },
  { name: "Luxury escapes", href: "/experiences/luxury" },
  { name: "Pilgrimage", href: "/experiences/pilgrimage" },
  { name: "Adventure", href: "/experiences/adventure" },
  { name: "Wildlife and safari", href: "/experiences/wildlife" },
  { name: "Culture and heritage", href: "/experiences/culture" },
  { name: "Explore all experiences", href: "/experiences" },
];

const companyLinks: FooterLink[] = [
  { name: "About us", href: "/about" },
  { name: "Global presence", href: "/our-offices" },
  { name: "Contact us", href: "/contact" },
  { name: "How to book", href: "/help?topic=booking" },
  { name: "FAQs", href: "/help" },
  { name: "Request callback", href: "/contact" },
  { name: "Plan a trip", href: "/customize" },
];

const presenceOrder = [
  "india",
  "united-states",
  "united-kingdom",
  "singapore",
  "kenya",
] as const;

function publishedMatch(packages: PackageSummary[], needles: string[]) {
  return packages.find((item) => {
    const haystack = [
      item.slug,
      item.title,
      item.destination.name,
      item.destination.country,
      item.destination.path,
    ]
      .join(" ")
      .toLowerCase();
    return needles.some((needle) => haystack.includes(needle.toLowerCase()));
  });
}

function indiaHref(name: string, packages: PackageSummary[]) {
  const published = publishedMatch(packages, [name]);
  if (published) return `/holidays/${published.slug}`;
  if (name === "Rajasthan") return "/destinations/india/rajasthan";
  if (name === "Goa") return "/destinations/india/goa";
  return `/packages/india?q=${encodeURIComponent(name)}`;
}

function internationalHref(
  item: (typeof internationalPriority)[number],
  packages: PackageSummary[],
) {
  if (item.name === "Israel") return item.href;
  const published = publishedMatch(packages, [...item.match, item.name]);
  if (published) return `/holidays/${published.slug}`;
  return item.href;
}

export function fallbackFooterNav(): FooterNav {
  return buildFooterNav({ packages: [], categories: [], offices: [] });
}

export function buildFooterNav({
  packages,
  categories,
  offices,
}: {
  packages: PackageSummary[];
  categories: CategoryCount[];
  offices: Office[];
}): FooterNav {
  const published = packages.filter(
    (item) => item.slug && !item.slug.endsWith("-draft"),
  );
  const knownInterests = new Set(categories.map((item) => item.slug));
  const experiences = experienceLinks.filter((link) => {
    const interest = new URL(
      link.href,
      "https://americco.local",
    ).searchParams.get("interest");
    return (
      !interest || knownInterests.size === 0 || knownInterests.has(interest)
    );
  });
  const presence = presenceOrder.flatMap((slug) => {
    const office = offices.find((item) => officeSlug(item.path) === slug);
    if (offices.length && !office) return [];
    return [
      {
        slug,
        name: office?.country ?? slug.replaceAll("-", " "),
        href: `/our-offices/${slug}`,
        photo: slug,
      },
    ];
  });
  return {
    columns: [
      {
        id: "india",
        title: "India packages",
        links: [
          ...indiaPriority.map((name) => ({
            name,
            href: indiaHref(name, published),
          })),
          { name: "Explore all India packages", href: "/packages/india" },
        ],
      },
      {
        id: "international",
        title: "International packages",
        links: [
          ...internationalPriority.map((item) => ({
            name: item.name,
            href: internationalHref(item, published),
          })),
          {
            name: "Explore all international packages",
            href: "/packages/international",
          },
        ],
      },
      {
        id: "experiences",
        title: "Travel experiences",
        links: experiences,
      },
      {
        id: "company",
        title: "Company and support",
        links: companyLinks,
      },
    ],
    presence,
  };
}

export function hideFooterCta(path: string) {
  return (
    path === "/" ||
    path === "/contact" ||
    path === "/customize" ||
    path.startsWith("/holidays/")
  );
}

export function hideMarketingFooter(path: string) {
  return path.startsWith("/staff") || path.startsWith("/admin");
}
