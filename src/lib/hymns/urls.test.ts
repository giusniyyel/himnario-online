import { getCollectionPageHref, getCollectionPath, getHymnPath } from "./urls";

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

  it("adds pagina for later pages", () => {
    expect(getCollectionPageHref("normal", 2)).toBe("/coleccion/normal?pagina=2");
  });
});
