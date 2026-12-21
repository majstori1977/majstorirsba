import { describe, expect, it } from "vitest";
import {
  firstFreeFeaturedPosition,
  isValidFeaturedPosition,
  sortProvidersForService,
} from "@/lib/featured-providers";

describe("Featured provider positions", () => {
  it("accepts only whole positions from 1 through 10", () => {
    expect(isValidFeaturedPosition(1)).toBe(true);
    expect(isValidFeaturedPosition(10)).toBe(true);
    expect(isValidFeaturedPosition(0)).toBe(false);
    expect(isValidFeaturedPosition(11)).toBe(false);
    expect(isValidFeaturedPosition(1.5)).toBe(false);
  });

  it("returns the first free position and reports when all ten are occupied", () => {
    expect(firstFreeFeaturedPosition([1, 2, 4])).toBe(3);
    expect(firstFreeFeaturedPosition([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])).toBeNull();
    expect(firstFreeFeaturedPosition([])).toBe(1);
  });

  it("puts positions 1 through 10 before unfeatured providers", () => {
    const sorted = sortProvidersForService([
      { name: "Bez isticanja", featured_position: null },
      { name: "Treći", featured_position: 3 },
      { name: "Prvi", featured_position: 1 },
      { name: "Drugi", featured_position: 2 },
    ]);
    expect(sorted.map((provider) => provider.name)).toEqual([
      "Prvi",
      "Drugi",
      "Treći",
      "Bez isticanja",
    ]);
  });

  it("keeps alphabetical ordering among unfeatured providers", () => {
    const sorted = sortProvidersForService([
      { name: "Zoran", featured_position: null },
      { name: "Istaknuti", featured_position: 10 },
      { name: "Adnan" },
      { name: "Marko", featured_position: null },
    ]);
    expect(sorted.map((provider) => provider.name)).toEqual([
      "Istaknuti",
      "Adnan",
      "Marko",
      "Zoran",
    ]);
  });
});
