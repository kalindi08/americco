import { describe, expect, it } from "vitest";
import {
  buildFooterNav,
  hideFooterCta,
  hideMarketingFooter,
} from "../../features/footer/nav";
import type { PackageSummary } from "../../features/catalog/model";

const rajasthan: PackageSummary = {
  slug: "rajasthan-in-colour",
  title: "Rajasthan in colour",
  destination: {
    name: "Rajasthan",
    country: "India",
    path: "/destinations/india/rajasthan",
  },
  duration_days: 7,
  style: "culture",
  stops: ["Jaipur"],
  photo: null,
  photos: [],
  inclusions: [],
  price: null,
  source: "sample",
  categories: ["india"],
  featured: true,
};

describe("footer navigation", () => {
  it("prefers published package links and keeps Israel prominent", () => {
    const nav = buildFooterNav({
      packages: [
        rajasthan,
        {
          ...rajasthan,
          slug: "island-days-in-krabi",
          title: "Island days in Krabi",
          destination: {
            name: "Krabi",
            country: "Thailand",
            path: "/destinations/thailand/krabi",
          },
          categories: ["international"],
        },
        {
          ...rajasthan,
          slug: "jerusalem-old-city-draft",
          title: "Jerusalem draft",
          destination: {
            name: "Jerusalem",
            country: "Israel",
            path: "/destinations/israel/jerusalem",
          },
          categories: ["israel"],
        },
      ],
      categories: [
        {
          slug: "honeymoon",
          name: "Honeymoons",
          summary: "Quiet places",
          count: 4,
        },
      ],
      offices: [
        {
          country: "India",
          iso2: "IN",
          path: "/destinations/india",
          city: null,
          name: null,
          address: null,
          phone: null,
          email: null,
          hours: null,
          languages: [],
          contact_verified_at: null,
          last_verified_at: null,
        },
      ],
    });
    const india = nav.columns.find((column) => column.id === "india");
    const international = nav.columns.find(
      (column) => column.id === "international",
    );
    expect(india?.links[0]).toEqual({
      name: "Rajasthan",
      href: "/holidays/rajasthan-in-colour",
    });
    expect(international?.links[0]?.href).toBe("/packages/israel");
    expect(
      international?.links.some((link) => link.href.includes("draft")),
    ).toBe(false);
    expect(
      international?.links.find((link) => link.name === "Thailand")?.href,
    ).toBe("/holidays/island-days-in-krabi");
    expect(nav.presence).toEqual([
      {
        slug: "india",
        name: "India",
        href: "/our-offices/india",
        photo: "india",
      },
    ]);
  });

  it("hides the marketing footer on staff routes and the CTA on conversion pages", () => {
    expect(hideMarketingFooter("/admin/newsletter")).toBe(true);
    expect(hideMarketingFooter("/about")).toBe(false);
    expect(hideFooterCta("/")).toBe(true);
    expect(hideFooterCta("/holidays/rajasthan-in-colour")).toBe(true);
    expect(hideFooterCta("/about")).toBe(false);
  });
});
