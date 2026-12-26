import { afterEach, describe, expect, it, vi } from "vitest";
import {
  readWishlist,
  toggleWishlist,
  writeWishlist,
} from "../../features/catalog/wishlist";

const memory = new Map<string, string>();
vi.stubGlobal("localStorage", {
  getItem: (name: string) => memory.get(name) ?? null,
  setItem: (name: string, value: string) => {
    memory.set(name, value);
  },
  clear: () => memory.clear(),
});

afterEach(() => {
  memory.clear();
});

describe("package wishlist", () => {
  it("stores only valid slugs and toggles membership", () => {
    expect(readWishlist()).toEqual([]);
    expect(toggleWishlist("temples-and-terraces-of-bali")).toEqual([
      "temples-and-terraces-of-bali",
    ]);
    expect(readWishlist()).toEqual(["temples-and-terraces-of-bali"]);
    expect(toggleWishlist("temples-and-terraces-of-bali")).toEqual([]);
  });

  it("drops unsafe stored values", () => {
    localStorage.setItem(
      "ah-package-wishlist",
      JSON.stringify(["ok-trip", "../admin", 12, "ok-trip"]),
    );
    expect(readWishlist()).toEqual(["ok-trip"]);
    expect(writeWishlist(["Not A Slug", "island-days-in-krabi"])).toEqual([
      "island-days-in-krabi",
    ]);
  });
});
