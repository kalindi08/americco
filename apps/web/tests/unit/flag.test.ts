import { describe, expect, it } from "vitest";
import { flagIsoFromSlug, isFlagIso } from "../../features/offices/flag-iso";

describe("branch country flags", () => {
  it("maps the five FastMyTrip branch slugs to ISO codes", () => {
    expect(flagIsoFromSlug("india")).toBe("IN");
    expect(flagIsoFromSlug("united-states")).toBe("US");
    expect(flagIsoFromSlug("united-kingdom")).toBe("GB");
    expect(flagIsoFromSlug("singapore")).toBe("SG");
    expect(flagIsoFromSlug("kenya")).toBe("KE");
    expect(flagIsoFromSlug("israel")).toBe("");
  });

  it("accepts only the published branch ISO codes", () => {
    expect(isFlagIso("IN")).toBe(true);
    expect(isFlagIso("PK")).toBe(false);
  });
});
