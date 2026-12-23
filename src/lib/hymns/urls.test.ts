import { getCollectionPageHref, getCollectionPath, getHymnOgImagePath, getHymnPath } from "./urls";

describe("getHymnPath", () => {
  it("returns a clean hymn pathname without tracking params", () => {
    expect(
      getHymnPath({
        collection: "normal",
        slug: "1-mas-alla-del-sol"
      })
    ).toBe("/himno/normal/1-mas-alla-del-sol");
  });
});

describe("getCollectionPath", () => {
  it("returns the collection pathname", () => {
    expect(getCollectionPath("special")).toBe("/coleccion/special");
  });
});

describe("getCollectionPageHref", () => {
  it("omits the query string on page 1", () => {
    expect(getCollectionPageHref("normal", 1)).toBe("/coleccion/normal");
  });

  it("uses a path segment for later pages", () => {
    expect(getCollectionPageHref("normal", 2)).toBe("/coleccion/normal/2");
  });
});

describe("getHymnOgImagePath", () => {
  it("is unique per hymn route", () => {
    expect(
      getHymnOgImagePath({
        collection: "normal",
        slug: "84-dios-os-guarde"
      })
    ).toBe("/himno/normal/84-dios-os-guarde/opengraph-image");
  });
});
