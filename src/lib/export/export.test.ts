import { hymns } from "@/lib/hymns/data";
import type { Hymn } from "@/lib/hymns/types";
import { buildArchiveEntries, getFileName, sanitizeFileName } from "./files";
import { toOpenLyrics, toOpenSong, toPlainText } from "./formats";

const hymn: Hymn = {
  id: "normal:7-a",
  collection: "normal",
  number: 7,
  suffix: "",
  slug: "7-a",
  title: 'PAZ & "GOZO"',
  displayTitle: 'Paz & "Gozo"',
  presentation: "V1 C V2 C",
  key: "",
  sections: [
    { kind: "verse", tag: "V1", label: "Estrofa 1", order: 1, lines: ["uno <uno>", ".punto"] },
    { kind: "chorus", tag: "C", label: "Coro", order: 2, lines: ["coro"] },
    { kind: "verse", tag: "V2", label: "Estrofa 2", order: 3, lines: ["dos"] }
  ],
  plainText: ""
};

const parse = (xml: string) => {
  const document = new DOMParser().parseFromString(xml, "application/xml");
  expect(document.querySelector("parsererror")).toBeNull();
  return document;
};

describe("export formats", () => {
  it("writes OpenSong tags, lyric lines and the sung order", () => {
    const document = parse(toOpenSong(hymn));

    expect(document.querySelector("lyrics")?.textContent).toBe("[V1]\n uno <uno>\n .punto\n\n[C]\n coro\n\n[V2]\n dos");
    expect(document.querySelector("presentation")?.textContent).toBe("V1 C V2 C");
    expect(document.querySelector("title")?.textContent).toBe('7 PAZ & "GOZO"');
  });

  it("writes OpenLyrics verses and verse order", () => {
    const document = parse(toOpenLyrics(hymn));

    expect(document.querySelector("verseOrder")?.textContent).toBe("v1 c v2 c");
    expect(Array.from(document.querySelectorAll("verse"), (verse) => verse.getAttribute("name"))).toEqual([
      "v1",
      "c",
      "v2"
    ]);
  });

  it("writes one text block per slide, repeating the chorus as sung", () => {
    expect(toPlainText(hymn)).toBe('7 Paz & "Gozo"\n\nuno <uno>\n.punto\n\ncoro\n\ndos\n\ncoro\n');
  });

  it("produces well-formed XML for every hymn", () => {
    for (const entry of hymns) {
      parse(toOpenSong(entry));
      parse(toOpenLyrics(entry));
    }
  });
});

describe("export files", () => {
  it("builds safe, sortable file names", () => {
    expect(sanitizeFileName('a/b: "c"?.')).toBe("a b c");
    expect(getFileName(hymn, "text")).toBe("007 Paz & Gozo.txt");
  });

  it("never overwrites an entry that has the same name", () => {
    expect(Object.keys(buildArchiveEntries([hymn, hymn], "text", "collections"))).toEqual([
      "Himnos Normales/007 Paz & Gozo.txt",
      "Himnos Normales/007 Paz & Gozo (2).txt"
    ]);
  });

  it("keeps the whole hymnal, one file per hymn", () => {
    expect(Object.keys(buildArchiveEntries(hymns, "opensong", "collections"))).toHaveLength(hymns.length);
  });

  it("numbers a service list in singing order", () => {
    expect(Object.keys(buildArchiveEntries([hymn], "openlyrics", "ordered"))).toEqual(["01 - 007 Paz & Gozo.xml"]);
  });
});
