import type { Photograph } from "./photography";

export type OfferStatus = "draft" | "published";

export type Offer = {
  id: string;
  title: string;
  status: OfferStatus;
  startsAt: string;
  endsAt: string;
  destination: string;
  photo: Photograph;
  description: string;
  href: string;
  cta: string;
};

const preview =
  "Local preview item for the Live offers row. No price, discount or availability is listed.";

// Temporary published preview items so the homepage row can be reviewed.
// Replace these with verified campaigns before any customer launch.
export const offers: Offer[] = [
  {
    id: "preview-maldives",
    title: "Maldives",
    status: "published",
    startsAt: "2026-12-01T00:00:00Z",
    endsAt: "2027-12-31T23:59:59Z",
    destination: "Maldives",
    photo: "maldives",
    description: `Open the Maldives destination page for current published details. ${preview}`,
    href: "/destinations/maldives",
    cta: "Explore destination",
  },
  {
    id: "preview-indonesia",
    title: "Indonesia",
    status: "published",
    startsAt: "2026-12-01T00:00:00Z",
    endsAt: "2027-12-31T23:59:59Z",
    destination: "Indonesia",
    photo: "indonesia",
    description: `Open the Indonesia destination page for current published details. ${preview}`,
    href: "/destinations/indonesia",
    cta: "Explore destination",
  },
  {
    id: "preview-japan",
    title: "Japan",
    status: "published",
    startsAt: "2026-12-01T00:00:00Z",
    endsAt: "2027-12-31T23:59:59Z",
    destination: "Japan",
    photo: "japan",
    description: `Open the Japan destination page for current published details. ${preview}`,
    href: "/destinations/japan",
    cta: "Explore destination",
  },
  {
    id: "preview-uae",
    title: "United Arab Emirates",
    status: "published",
    startsAt: "2026-12-01T00:00:00Z",
    endsAt: "2027-12-31T23:59:59Z",
    destination: "United Arab Emirates",
    photo: "united-arab-emirates",
    description: `Open the United Arab Emirates destination page for current published details. ${preview}`,
    href: "/destinations/united-arab-emirates",
    cta: "Explore destination",
  },
  {
    id: "preview-singapore",
    title: "Singapore",
    status: "published",
    startsAt: "2026-12-01T00:00:00Z",
    endsAt: "2027-12-31T23:59:59Z",
    destination: "Singapore",
    photo: "singapore",
    description: `Open the Singapore destination page for current published details. ${preview}`,
    href: "/destinations/singapore",
    cta: "Explore destination",
  },
  {
    id: "preview-vietnam",
    title: "Vietnam",
    status: "published",
    startsAt: "2026-12-01T00:00:00Z",
    endsAt: "2027-12-31T23:59:59Z",
    destination: "Vietnam",
    photo: "vietnam",
    description: `Open the Vietnam destination page for current published details. ${preview}`,
    href: "/destinations/vietnam",
    cta: "Explore destination",
  },
];

function instant(value: string) {
  const time = Date.parse(value);
  return Number.isFinite(time) ? time : null;
}

export function activeOffers(now: Date, items: readonly Offer[] = offers) {
  const stamp = now.getTime();
  return items.filter((offer) => {
    const start = instant(offer.startsAt);
    const end = instant(offer.endsAt);
    return (
      offer.status === "published" &&
      start !== null &&
      end !== null &&
      start <= stamp &&
      stamp < end &&
      offer.title.trim() !== "" &&
      offer.href.startsWith("/")
    );
  });
}
