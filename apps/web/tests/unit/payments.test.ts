import { describe, expect, it } from "vitest";
import { footerPaymentItems } from "../../features/footer/preview";
import { paymentFixtures } from "../../features/payments/fixtures";
import {
  isPublicPaymentMethod,
  listPublicPaymentMethods,
  paymentCategories,
  type PaymentMethod,
} from "../../features/payments/methods";

const verified: PaymentMethod = {
  id: "verified-one",
  displayName: "Verified method",
  logoSrc: "/payments/verified-one.svg",
  alt: "Verified method",
  provider: "FastMyTrip",
  markets: ["IN"],
  currencies: ["INR"],
  verificationStatus: "verified",
  displayOrder: 2,
  enabled: true,
  lastVerified: "2026-12-01",
};

describe("payment methods", () => {
  it("uses local colour marks for the five confirmed categories", () => {
    expect(listPublicPaymentMethods()).toEqual([]);
    expect(paymentCategories.map((method) => method.id)).toEqual([
      "credit",
      "debit",
      "upi",
      "online",
      "transfer",
    ]);
    for (const method of paymentCategories) {
      expect(method.src).toBe(`/payments/${method.id}.svg`);
      expect(method.alt).toBe(method.name);
    }
  });

  it("publishes only verified enabled FastMyTrip methods", () => {
    expect(isPublicPaymentMethod(verified)).toBe(true);
    expect(
      isPublicPaymentMethod({ ...verified, verificationStatus: "unverified" }),
    ).toBe(false);
    expect(isPublicPaymentMethod({ ...verified, enabled: false })).toBe(false);
    expect(
      listPublicPaymentMethods(
        [
          verified,
          { ...verified, id: "later", displayOrder: 1, markets: [] },
          { ...verified, id: "other-market", markets: ["US"] },
        ],
        "IN",
      ).map((item) => item.id),
    ).toEqual(["later", "verified-one"]);
  });

  it("replaces general categories when provider records are available", () => {
    expect(footerPaymentItems([])).toEqual(paymentCategories);
    expect(footerPaymentItems([verified])).toEqual([verified]);
  });

  it("never presents development payment marks in the public footer", () => {
    for (const mark of paymentFixtures)
      expect(footerPaymentItems([])).not.toContainEqual(mark);
  });

  it("keeps development marks unnamed as real payment brands", () => {
    expect(paymentFixtures.length).toBeGreaterThan(3);
    for (const item of paymentFixtures) {
      expect(item.name.startsWith("Pay fixture ")).toBe(true);
      expect(item.alt.startsWith("Development payment fixture")).toBe(true);
      expect(item.src.startsWith("data:image/svg+xml")).toBe(true);
    }
  });
});
