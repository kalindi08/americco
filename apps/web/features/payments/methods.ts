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

// Owner-confirmed categories, 26 Dec 2026. These are original category
// icons, not third-party logos or a live availability check.
const categories = [
  ["credit", "Credit cards", "M3 5h26v20H3z M3 11h26 M8 20h5"],
  ["debit", "Debit cards", "M3 5h26v20H3z M8 10h6v5H8z M8 20h5m5 0h6"],
  ["upi", "UPI", "M8 2h16v28H8z M13 25h6 M12 13l3 3 6-7"],
  [
    "online",
    "Net banking",
    "M2 10 16 3 30 10Z M6 14v10m7-10v10m6-10v10m7-10v10M3 28h26",
  ],
  [
    "wallet",
    "Wallets",
    "M26 10V6H5a2 2 0 0 0 0 4h24v17H5a2 2 0 0 1-2-2V8 M29 15h-9v7h9 M24 18.5h1",
  ],
  ["transfer", "Bank transfer", "M3 10h25l-6-6 M29 22H4l6 6"],
] as const;

export const paymentCategories: BrandLogoItem[] = categories.map(
  ([id, displayName, path]) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="156" height="36" viewBox="0 0 156 36">
    <path transform="translate(3 2)" d="${path}" stroke="#12685d" stroke-linejoin="round" stroke-linecap="round" stroke-width="2" fill="none"/>
    <text x="42" y="24" font-family="Arial,sans-serif" font-size="17" font-weight="bold" fill="#0c2133">${displayName}</text></svg>`;
    return {
      id,
      name: displayName,
      src: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`,
      alt: displayName,
    };
  },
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
