import { describe, expect, it } from "vitest";
import {
  paymentSchedule,
  termsSections,
  termsSource,
} from "../../features/legal/terms";

describe("owner terms", () => {
  it("keeps the supplied payment schedule and section headings", () => {
    expect(termsSource).toContain("TERMS & CONDITIONS");
    expect(paymentSchedule).toEqual([
      ["180 days", "20,000 per person Partial-refundable"],
      ["120 days", "35% of holiday cost"],
      ["90 days", "60% of holiday cost"],
      ["30 days", "100% of holiday cost"],
    ]);
    expect(termsSections.map((section) => section.id)).toContain("health");
    expect(
      termsSections.find((section) => section.id === "package-terms")
        ?.blocks[0],
    ).toEqual({
      type: "p",
      text: "All packages are subject to applicable Terms & Conditions. By making a payment, the customer confirms acceptance of all applicable terms and conditions.",
    });
    expect(
      termsSections.find((section) => section.id === "refund-claims")
        ?.blocks[0],
    ).toEqual({
      type: "p",
      text: "In case of package cancellation, customers must submit their refund claim within 72 hours of cancellation. Refunds will be processed as per the applicable cancellation and refund policy.",
    });
    expect(
      termsSections.find((section) => section.id === "interpretation")
        ?.blocks[0],
    ).toMatchObject({
      type: "ul",
    });
    const interpretation = termsSections.find(
      (section) => section.id === "interpretation",
    );
    expect(interpretation?.blocks[0]).toEqual(
      expect.objectContaining({
        items: expect.arrayContaining([
          expect.stringContaining("Connaught Place Services LLP"),
        ]),
      }),
    );
  });
});
