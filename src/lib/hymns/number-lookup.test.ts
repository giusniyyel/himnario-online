import { findByNumber, getMaxNumber } from "./number-lookup";
import type { HymnListItem } from "./types";

const item = (collection: "normal" | "special", number: number, suffix = ""): HymnListItem => ({
  id: `${collection}:${number}${suffix}`,
  collection,
  number,
  suffix,
  slug: `${number}${suffix}`,
  displayTitle: "Himno",
  excerpt: ""
});

const hymns = [item("normal", 13), item("normal", 133, "A"), item("normal", 133, "B"), item("special", 13)];

describe("number lookup", () => {
  it("returns only the exact number in the chosen collection", () => {
    expect(findByNumber(hymns, "normal", "13").map((hymn) => hymn.id)).toEqual(["normal:13"]);
  });

  it("returns every suffixed hymn for a number", () => {
    expect(findByNumber(hymns, "normal", "133")).toHaveLength(2);
  });

  it("returns nothing for an empty or unknown entry", () => {
    expect(findByNumber(hymns, "normal", "")).toEqual([]);
    expect(findByNumber(hymns, "special", "99")).toEqual([]);
  });

  it("knows the last number of a collection", () => {
    expect(getMaxNumber(hymns, "normal")).toBe(133);
  });
});
