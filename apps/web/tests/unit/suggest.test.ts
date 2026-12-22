import { describe, expect, it } from "vitest";
import { airports } from "../../features/home/airports";
import { matchPlaces, region, type Place } from "../../features/search/suggest";
import { busCities, stayCities } from "../../features/home/places";

const codes = (query: string, items: Place[] = airports) =>
  matchPlaces(items, query).map((item) => item.code);

describe("type-to-search places", () => {
  it("suggests nothing until something is typed", () => {
    expect(codes("")).toEqual([]);
    expect(codes("   ")).toEqual([]);
  });

  it("finds airports by state, country, city, airport name or code", () => {
    expect(codes("Kerala")).toEqual(["COK", "CCJ", "TRV"]);
    expect(codes("goa")).toEqual(["GOI", "GOX"]);
    expect(codes("thailand")).toEqual(["BKK", "DMK", "KBV", "HKT"]);
    expect(codes("Switzerland")).toEqual(["GVA", "ZRH"]);
    expect(codes("india")).toHaveLength(
      airports.filter((item) => item.country === "India").length,
    );
    expect(codes("Kempegowda")).toEqual(["BLR"]);
    expect(codes("lhr")[0]).toBe("LHR");
    expect(codes("nevsehir")).toEqual(["NAV"]);
    expect(codes("Ile-de")).toEqual(["CDG", "ORY"]);
  });

  it("understands everyday names and ranks exact codes, then cities", () => {
    expect(codes("UAE")).toEqual(["AUH", "DXB"]);
    expect(codes("Bombay")).toEqual(["BOM"]);
    expect(codes("bangalore")).toEqual(["BLR"]);
    expect(codes("turkey")).toEqual(["NAV", "IST", "SAW", "ASR"]);
    expect(codes("usa")).toEqual(["LAX", "EWR", "JFK", "SFO"]);
    expect(codes("nag")).toEqual(["NAG", "SXR"]);
    expect(codes("pa")[0]).toBe("PAT");
  });

  it("covers every airport once with a state or country", () => {
    expect(new Set(airports.map((a) => a.code)).size).toBe(airports.length);
    expect(airports.length).toBeGreaterThan(60);
    for (const item of airports) expect(item.country).toBeTruthy();
    expect(region(airports.find((a) => a.code === "SIN")!)).toBe("Singapore");
    expect(region(airports.find((a) => a.code === "COK")!)).toBe(
      "Kerala, India",
    );
  });

  it("suggests stay and bus places the same way", () => {
    expect(codes("Himachal", stayCities)).toEqual([
      "dharamshala",
      "manali",
      "shimla",
    ]);
    expect(codes("bali", stayCities)).toEqual(["bali"]);
    expect(codes("Kerala", busCities)).toContain("munnar");
    expect(busCities.every((city) => city.country === "India")).toBe(true);
    expect(codes("Dubai", busCities)).toEqual([]);
  });
});
