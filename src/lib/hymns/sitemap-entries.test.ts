import { hymns } from "./data";
import { getCollectionPageCount } from "./pagination";
import { buildSitemapEntries } from "./sitemap-entries";

const siteUrl = "https://himnario.giusniyyel.dev";

describe("buildSitemapEntries", () => {
  const entries = buildSitemapEntries({ siteUrl, hymns });
  const urls = entries.map((entry) => entry.url);

  it("uses the canonical host for every URL", () => {
    expect(urls.every((url) => url.startsWith(siteUrl))).toBe(true);
  });

  it("includes one URL per hymn", () => {
    expect(urls.filter((url) => url.includes("/himno/"))).toHaveLength(hymns.length);
    expect(urls).toContain(`${siteUrl}/himno/normal/1-mas-alla-del-sol`);
  });

  it("includes collection pagination pages", () => {
    const normalPages = getCollectionPageCount(hymns.filter((hymn) => hymn.collection === "normal").length);
    const specialPages = getCollectionPageCount(hymns.filter((hymn) => hymn.collection === "special").length);

    expect(urls).toContain(`${siteUrl}/coleccion/normal`);
    expect(urls).toContain(`${siteUrl}/coleccion/normal/2`);
    expect(urls).toContain(`${siteUrl}/coleccion/special`);
    expect(urls.some((url) => url.includes("/buscar"))).toBe(false);
    expect(urls.some((url) => url.includes("pagina="))).toBe(false);
    expect(urls.filter((url) => url.includes("/coleccion/normal"))).toHaveLength(normalPages);
    expect(urls.filter((url) => url.includes("/coleccion/special"))).toHaveLength(specialPages);
  });

  it("does not stamp a fresh lastModified on every build", () => {
    expect(entries.every((entry) => entry.lastModified === undefined)).toBe(true);
  });
});
