import {
  buildCollectionStaticParams,
  getAdjacentHymns,
  getCollectionPageCount,
  paginateItems,
  parsePage,
  resolveCollectionPageParam
} from "./pagination";

const items = Array.from({ length: 50 }, (_, index) => ({ id: String(index + 1) }));

describe("parsePage", () => {
  it("defaults invalid values to page 1", () => {
    expect(parsePage(undefined, 12)).toBe(1);
    expect(parsePage("abc", 12)).toBe(1);
    expect(parsePage("0", 12)).toBe(1);
  });

  it("clamps to the last page", () => {
    expect(parsePage("99", 12)).toBe(12);
  });
});

describe("getCollectionPageCount", () => {
  it("uses 24 hymns per page", () => {
    expect(getCollectionPageCount(24)).toBe(1);
    expect(getCollectionPageCount(25)).toBe(2);
    expect(getCollectionPageCount(278)).toBe(12);
  });
});

describe("paginateItems", () => {
  it("returns hymns 25-48 on page 2", () => {
    const page = paginateItems(items, "2");

    expect(page.currentPage).toBe(2);
    expect(page.totalPages).toBe(3);
    expect(page.items.map((item) => item.id)).toEqual(
      Array.from({ length: 24 }, (_, index) => String(index + 25))
    );
    expect(page.startItem).toBe(25);
    expect(page.endItem).toBe(48);
  });
});

describe("resolveCollectionPageParam", () => {
  it("treats a missing segment as page 1", () => {
    expect(resolveCollectionPageParam(undefined)).toBe(1);
    expect(resolveCollectionPageParam([])).toBe(1);
  });

  it("accepts page 2+", () => {
    expect(resolveCollectionPageParam(["2"])).toBe(2);
  });

  it("rejects page 1, junk, and extra segments", () => {
    expect(resolveCollectionPageParam(["1"])).toBeNull();
    expect(resolveCollectionPageParam(["abc"])).toBeNull();
    expect(resolveCollectionPageParam(["2", "3"])).toBeNull();
  });
});

describe("buildCollectionStaticParams", () => {
  it("emits the index route and one param per extra page", () => {
    const hymns = Array.from({ length: 50 }, (_, index) => ({
      collection: index < 25 ? ("normal" as const) : ("special" as const)
    }));

    expect(buildCollectionStaticParams(hymns)).toEqual([
      { collection: "normal", page: [] },
      { collection: "normal", page: ["2"] },
      { collection: "special", page: [] },
      { collection: "special", page: ["2"] }
    ]);
  });
});

describe("getAdjacentHymns", () => {
  const hymns = [{ id: "a" }, { id: "b" }, { id: "c" }];

  it("returns previous and next neighbors", () => {
    expect(getAdjacentHymns(hymns, "b")).toEqual({ previous: { id: "a" }, next: { id: "c" } });
  });

  it("returns null at the ends", () => {
    expect(getAdjacentHymns(hymns, "a").previous).toBeNull();
    expect(getAdjacentHymns(hymns, "c").next).toBeNull();
  });
});
