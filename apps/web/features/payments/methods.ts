import type { BrandLogoItem } from "../marquee/brand-logo-marquee";

export type PaymentMethod = {
  id: string;
  displayName: string;
  logoSrc: string;
  alt: string;
  provider: "FastMyTrip";
  markets: string[];
  currencies: string[];
  verificationStatus: "unverified" | "verified" | "rejected";
  displayOrder: number;
  enabled: boolean;
  lastVerified: string | null;
};

// Owner-confirmed payment options. UPI artwork from the NPCI Brand Centre
// via https://commons.wikimedia.org/wiki/File:UPI-Logo-vector.svg
// The four general payment categories use original artwork.
const categories = [
  ["credit", "Credit cards"],
  ["debit", "Debit cards"],
  ["upi", "UPI"],
  ["online", "Net banking"],
  ["transfer", "Bank transfer"],
] as const;

export const paymentCategories: BrandLogoItem[] = categories.map(
  ([id, name]) => ({
    id,
    name,
    src: `/payments/${id}.svg`,
    alt: name,
  }),
);

// Keep verified provider records separate from owner-supplied categories.
export const paymentMethods: PaymentMethod[] = [];

export function isPublicPaymentMethod(method: PaymentMethod) {
  return (
    method.provider === "FastMyTrip" &&
    method.verificationStatus === "verified" &&
    method.enabled &&
    Boolean(method.logoSrc) &&
    Boolean(method.lastVerified)
  );
}

export function listPublicPaymentMethods(
  methods: PaymentMethod[] = paymentMethods,
  market?: string,
) {
  return methods
    .filter(isPublicPaymentMethod)
    .filter(
      (method) =>
        !market ||
        method.markets.length === 0 ||
        method.markets.includes(market),
    )
    .sort((left, right) => left.displayOrder - right.displayOrder);
}
