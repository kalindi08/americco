import { describe, expect, it } from "vitest";
import { footerAffiliationItems } from "../../features/footer/preview";
import { affiliationFixtures } from "../../features/marquee/fixtures";
import type { PublicAffiliation } from "../../features/footer/recognition";

const verified: PublicAffiliation = {
  slug: "verified-mark",
  organization_name: "Verified mark",
  logo_path: "/affiliations/verified-mark.svg",
  alt_text: "Verified mark",
  affiliation_type: "membership",
  public_url: null,
};

describe("affiliation names", () => {
  it("prioritizes published marks", () => {
    expect(footerAffiliationItems([verified])).toEqual([verified]);
  });
  it("uses the five confirmed names without artwork when the API has no marks", () => {
    const fallback = footerAffiliationItems([]);
    expect(fallback.map((item) => "name" in item && item.name)).toEqual([
      "TAAI",
      "TAFI",
      "IAAI",
      "IATO",
      "OTOAI",
    ]);
    expect(
      fallback.every((item) => !("src" in item) && !("logo_path" in item)),
    ).toBe(true);
  });

  it("keeps development marks unnamed as real organisations", () => {
    expect(affiliationFixtures.length).toBeGreaterThan(3);
    for (const item of affiliationFixtures) {
      expect(item.name.startsWith("Fixture ")).toBe(true);
      expect(item.alt.startsWith("Sample ")).toBe(true);
      expect(item.src.startsWith("data:image/svg+xml")).toBe(true);
      expect(item.href).toBeUndefined();
    }
  });
});
