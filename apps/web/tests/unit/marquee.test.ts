import { describe, expect, it } from "vitest";
import {
  footerAffiliationItems,
  usingSampleAffiliations,
} from "../../features/footer/preview";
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

describe("affiliation fixtures", () => {
  it("shows labelled sample marks until a verified affiliation exists", () => {
    expect(usingSampleAffiliations([])).toBe(true);
    expect(footerAffiliationItems([])).toEqual(affiliationFixtures);
    expect(usingSampleAffiliations([verified])).toBe(false);
    expect(footerAffiliationItems([verified])).toEqual([verified]);
  });

  it("hides labelled sample marks in production", () => {
    const previous = process.env.APP_ENV;
    process.env.APP_ENV = "production";
    expect(usingSampleAffiliations([])).toBe(false);
    expect(footerAffiliationItems([])).toEqual([]);
    if (previous === undefined) delete process.env.APP_ENV;
    else process.env.APP_ENV = previous;
  });

  it("keeps development marks unnamed as real organisations", () => {
    expect(affiliationFixtures.length).toBeGreaterThan(3);
    for (const item of affiliationFixtures) {
      expect(item.name.startsWith("Fixture ")).toBe(true);
      expect(item.alt.startsWith("Development fixture")).toBe(true);
      expect(item.src.startsWith("data:image/svg+xml")).toBe(true);
      expect(item.href).toBeUndefined();
    }
  });
});
