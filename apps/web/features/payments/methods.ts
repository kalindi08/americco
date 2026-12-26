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

/** Approved public list. Empty until FastMyTrip payment methods are verified. */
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
