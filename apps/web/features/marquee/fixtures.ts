import type { BrandLogoItem } from "./brand-logo-marquee";

function mark(name: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="48" viewBox="0 0 160 48"><text x="80" y="30" text-anchor="middle" font-family="Georgia, serif" font-size="16" fill="#0C2133">${name}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/** Labelled sample marks. These are not published affiliations. */
export const affiliationFixtures: BrandLogoItem[] = [
  {
    id: "fixture-a",
    name: "Fixture A",
    src: mark("Fixture A"),
    alt: "Development fixture mark A",
  },
  {
    id: "fixture-b",
    name: "Fixture B",
    src: mark("Fixture B"),
    alt: "Development fixture mark B",
  },
  {
    id: "fixture-c",
    name: "Fixture C",
    src: mark("Fixture C"),
    alt: "Development fixture mark C",
  },
  {
    id: "fixture-d",
    name: "Fixture D",
    src: mark("Fixture D"),
    alt: "Development fixture mark D",
  },
  {
    id: "fixture-e",
    name: "Fixture E",
    src: mark("Fixture E"),
    alt: "Development fixture mark E",
  },
];
