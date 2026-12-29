import type { BrandLogoItem } from "./brand-logo-marquee";

// Original illustrative emblems only. Do not use real trade names or seals.
const emblems = [
  ["Mountains", "#12685d", "M2 25 12 6 17 15 21 10 29 25Z M9 12l3 3 3-3"],
  [
    "Heritage",
    "#96522e",
    "M2 10 16 3 30 10Z M6 13v12m7-12v12m6-12v12m7-12v12M3 28h26",
  ],
  ["Oceans", "#18639a", "M5 18 16 3v15ZM20 9l6 9h-6ZM3 22h26l-5 5H8Z"],
  [
    "Journeys",
    "#605291",
    "M16 2 20 12 30 16 20 20 16 30 12 20 2 16 12 12Z M16 13v6",
  ],
  ["Wildlife", "#32663d", "M4 27 22 10M8 23C2 9 16 6 28 4 27 18 23 29 8 23Z"],
] as const;

export const affiliationFixtures: BrandLogoItem[] = emblems.map(
  ([title, ink, path], index) => {
    const key = String.fromCharCode(65 + index);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="48" viewBox="0 0 160 48">
    <path transform="translate(5 8)" d="${path}" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round" fill="none"/>
    <text x="45" y="24" fill="${ink}" font-family="Georgia,serif" font-size="19" font-weight="bold">${title}</text>
    <text x="46" y="39" fill="#405466" font-family="Arial,sans-serif" font-size="12">Sample ${key}</text></svg>`;
    return {
      id: `fixture-${key.toLowerCase()}`,
      name: `Fixture ${key}`,
      src: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`,
      alt: `Sample ${title} emblem`,
    };
  },
);
