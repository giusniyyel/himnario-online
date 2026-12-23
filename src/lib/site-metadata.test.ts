import { createHymnMetadata, createRootMetadata } from "./site-metadata";

describe("createRootMetadata", () => {
  it("does not set a homepage canonical or hreflang that can leak to child pages", () => {
    expect(createRootMetadata().alternates).toBeUndefined();
  });
});

describe("createHymnMetadata", () => {
  it("does not pin hymn pages to the site-wide Open Graph image", () => {
    const metadata = createHymnMetadata({
      hymnTitle: "84 Dios Os Guarde",
      collectionLabel: "Himnos Normales",
      excerpt: "Dios os guarde en su santo amor,",
      path: "/himno/normal/84-dios-os-guarde"
    });

    expect(metadata.openGraph?.images).toBeUndefined();
    expect(metadata.twitter?.images).toBeUndefined();
  });
});
