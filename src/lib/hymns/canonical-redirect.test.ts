import { getCollectionCanonicalPath, getHymnCanonicalPath } from "./canonical-redirect";

describe("getHymnCanonicalPath", () => {
  it("returns the pathname when tracking params are present", () => {
    const params = new URLSearchParams("from=catalog&pagina=2");

    expect(getHymnCanonicalPath("/himno/normal/1-mas-alla-del-sol", params)).toBe(
      "/himno/normal/1-mas-alla-del-sol"
    );
  });

  it("returns null for clean hymn URLs", () => {
    expect(getHymnCanonicalPath("/himno/normal/1-mas-alla-del-sol", new URLSearchParams())).toBeNull();
  });

  it("ignores collection pagination URLs", () => {
    expect(getHymnCanonicalPath("/coleccion/normal", new URLSearchParams("pagina=2"))).toBeNull();
  });
});

describe("getCollectionCanonicalPath", () => {
  it("rewrites query pagination to a path", () => {
    expect(getCollectionCanonicalPath("/coleccion/normal", new URLSearchParams("pagina=2"))).toBe(
      "/coleccion/normal/2"
    );
  });

  it("collapses page 1 query and /1 onto the collection root", () => {
    expect(getCollectionCanonicalPath("/coleccion/special", new URLSearchParams("pagina=1"))).toBe(
      "/coleccion/special"
    );
    expect(getCollectionCanonicalPath("/coleccion/special/1", new URLSearchParams())).toBe("/coleccion/special");
  });

  it("sends invalid query pages to the collection root", () => {
    expect(getCollectionCanonicalPath("/coleccion/normal", new URLSearchParams("pagina=abc"))).toBe(
      "/coleccion/normal"
    );
    expect(getCollectionCanonicalPath("/coleccion/normal", new URLSearchParams("pagina=0"))).toBe(
      "/coleccion/normal"
    );
  });

  it("leaves canonical path pages alone", () => {
    expect(getCollectionCanonicalPath("/coleccion/normal", new URLSearchParams())).toBeNull();
    expect(getCollectionCanonicalPath("/coleccion/normal/2", new URLSearchParams())).toBeNull();
  });
});
