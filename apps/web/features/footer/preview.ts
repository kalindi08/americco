import type { BrandLogoItem } from "../marquee/brand-logo-marquee";
import type { MembershipName } from "../marquee/brand-logo-marquee";
import { paymentCategories } from "../payments/methods";
import type { PaymentMethod } from "../payments/methods";
import type { PublicAffiliation } from "./recognition";

// Owner-confirmed names only. The CMS remains authoritative for published marks.
export const memberships: MembershipName[] = [
  { id: "taai", name: "TAAI", alt: "Travel Agents Association of India" },
  { id: "tafi", name: "TAFI", alt: "Travel Agents Federation of India" },
  { id: "iaai", name: "IAAI", alt: "IATA Agents Association of India" },
  { id: "iato", name: "IATO", alt: "Indian Association of Tour Operators" },
  {
    id: "otoai",
    name: "OTOAI",
    alt: "Outbound Tour Operators Association of India",
  },
];

export function footerAffiliationItems(
  items: PublicAffiliation[],
): Array<PublicAffiliation | MembershipName> {
  return items.length ? items : memberships;
}

export function footerPaymentItems(
  items: PaymentMethod[],
): Array<PaymentMethod | BrandLogoItem> {
  if (items.length) return items;
  return paymentCategories;
}
