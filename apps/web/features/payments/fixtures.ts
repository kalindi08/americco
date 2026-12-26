import type { BrandLogoItem } from "../marquee/brand-logo-marquee";

function mark(name: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="28" viewBox="0 0 96 28"><text x="48" y="18" text-anchor="middle" font-family="Georgia, serif" font-size="11" fill="#0C2133">${name}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/** Labelled sample marks. These are not FastMyTrip payment methods. */
export const paymentFixtures: BrandLogoItem[] = [
  {
    id: "pay-fixture-a",
    name: "Pay fixture A",
    src: mark("Pay A"),
    alt: "Development payment fixture A",
  },
  {
    id: "pay-fixture-b",
    name: "Pay fixture B",
    src: mark("Pay B"),
    alt: "Development payment fixture B",
  },
  {
    id: "pay-fixture-c",
    name: "Pay fixture C",
    src: mark("Pay C"),
    alt: "Development payment fixture C",
  },
  {
    id: "pay-fixture-d",
    name: "Pay fixture D",
    src: mark("Pay D"),
    alt: "Development payment fixture D",
  },
  {
    id: "pay-fixture-e",
    name: "Pay fixture E",
    src: mark("Pay E"),
    alt: "Development payment fixture E",
  },
  {
    id: "pay-fixture-f",
    name: "Pay fixture F",
    src: mark("Pay F"),
    alt: "Development payment fixture F",
  },
];
