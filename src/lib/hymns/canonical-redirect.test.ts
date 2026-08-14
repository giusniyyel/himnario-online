import { getHymnCanonicalPath } from "./canonical-redirect";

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
