import { toHymnListItem, toHymnListItems } from "./list-item";
import type { Hymn } from "./types";

const hymn: Hymn = {
  id: "normal:84-dios-os-guarde",
  collection: "normal",
  number: 84,
  suffix: "",
  slug: "84-dios-os-guarde",
  title: "DIOS OS GUARDE",
  displayTitle: "Dios Os Guarde",
  presentation: "V1 C V2 C V3 C V4 C",
  key: "G",
  sections: [
    {
      kind: "verse",
      tag: "V1",
      label: "Estrofa 1",
      order: 1,
      lines: ["Dios os guarde en su santo amor,", "Hasta el día en que lleguemos,"]
    }
  ],
  plainText: "Dios os guarde en su santo amor,\nHasta el día en que lleguemos,"
};

describe("toHymnListItem", () => {
  it("keeps listing fields and the first lyric line as excerpt", () => {
    expect(toHymnListItem(hymn)).toEqual({
      id: "normal:84-dios-os-guarde",
      collection: "normal",
      number: 84,
      suffix: "",
      slug: "84-dios-os-guarde",
      displayTitle: "Dios Os Guarde",
      excerpt: "Dios os guarde en su santo amor,"
    });
  });

  it("does not include lyrics payload fields", () => {
    const item = toHymnListItem(hymn);

    expect(item).not.toHaveProperty("sections");
    expect(item).not.toHaveProperty("plainText");
    expect(item).not.toHaveProperty("presentation");
    expect(item).not.toHaveProperty("key");
    expect(item).not.toHaveProperty("title");
    expect(JSON.stringify(item)).not.toContain("Hasta el día en que lleguemos");
  });

  it("falls back when a hymn has no lines", () => {
    expect(toHymnListItem({ ...hymn, sections: [] }).excerpt).toBe("Himno");
  });
});

describe("toHymnListItems", () => {
  it("maps every hymn", () => {
    expect(toHymnListItems([hymn])).toHaveLength(1);
  });
});
