import { describe, expect, it } from "vitest";
import {
  footerPaymentItems,
  usingSamplePayments,
} from "../../features/footer/preview";
import { paymentFixtures } from "../../features/payments/fixtures";
import {
  isPublicPaymentMethod,
  listPublicPaymentMethods,
  paymentMethods,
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
  it("keeps the public catalogue empty until methods are verified", () => {
    expect(paymentMethods).toEqual([]);
    expect(listPublicPaymentMethods()).toEqual([]);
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

  it("shows labelled sample marks until a verified method exists", () => {
    expect(usingSamplePayments([])).toBe(true);
    expect(footerPaymentItems([])).toEqual(paymentFixtures);
    expect(usingSamplePayments([verified])).toBe(false);
    expect(footerPaymentItems([verified])).toEqual([verified]);
  });

  it("hides labelled sample payment marks in production", () => {
    const previous = process.env.APP_ENV;
    process.env.APP_ENV = "production";
    expect(usingSamplePayments([])).toBe(false);
    expect(footerPaymentItems([])).toEqual([]);
    if (previous === undefined) delete process.env.APP_ENV;
    else process.env.APP_ENV = previous;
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
