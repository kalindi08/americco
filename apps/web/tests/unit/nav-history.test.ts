import { describe, expect, it } from "vitest";
import {
  fallbackHref,
  hasInternalPrevious,
  showInteriorBack,
} from "../../features/nav/history";

describe("interior back navigation", () => {
  it("chooses a local parent for direct visits", () => {
    expect(fallbackHref("/holidays/bali-escape")).toBe("/holidays");
    expect(fallbackHref("/destinations/india")).toBe("/destinations");
    expect(fallbackHref("/destinations/india/goa")).toBe("/destinations/india");
    expect(fallbackHref("/destinations/../unknown")).toBe("/destinations");
    expect(fallbackHref("/packages/pilgrimage")).toBe("/holidays");
    expect(fallbackHref("/help")).toBe("/");
    expect(fallbackHref("//external.invalid")).toBe("/");
  });

  it("requires a known same-origin entry immediately behind the current one", () => {
    const origin = "https://americcoholidays.com";
    const current = { key: "b", url: origin + "/contact", index: 2 };
    const previous = {
      key: "a",
      url: origin + "/holidays?style=beach",
      index: 1,
    };
    expect(hasInternalPrevious([previous, current], current, origin)).toBe(
      true,
    );
    expect(hasInternalPrevious([current], current, origin)).toBe(false);
    expect(
      hasInternalPrevious(
        [{ ...previous, index: 0 }, current],
        current,
        origin,
      ),
    ).toBe(false);
    for (const url of [
      "",
      null,
      "data:,x",
      "https://external.invalid",
      "https://americcoholidays.com.example.com/",
    ])
      expect(
        hasInternalPrevious([{ ...previous, url }, current], current, origin),
      ).toBe(false);
  });

  it("hides Back on the homepage and staff chrome", () => {
    expect(showInteriorBack("/")).toBe(false);
    expect(showInteriorBack("/admin")).toBe(false);
    expect(showInteriorBack("/staff/login")).toBe(false);
    expect(showInteriorBack("/holidays")).toBe(true);
  });
});
