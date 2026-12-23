import { buildSearchIndex, searchHymns } from "./search";
import type { Hymn } from "./types";

const hymns: Hymn[] = [
  {
    id: "normal:1-mas-alla-del-sol",
    collection: "normal",
    number: 1,
    suffix: "",
    slug: "1-mas-alla-del-sol",
    title: "MÁS ALLÁ DEL SOL",
    displayTitle: "Más Allá Del Sol",
    presentation: "V1 C",
    key: "",
    sections: [{ kind: "verse", tag: "V1", label: "Estrofa 1", order: 1, lines: ["tengo mi mansión"] }],
    plainText: "tengo mi mansión"
  },
  {
    id: "special:15-cristo-mi-rey",
    collection: "special",
    number: 15,
    suffix: "",
    slug: "15-cristo-mi-rey",
    title: "CRISTO MI REY",
    displayTitle: "Cristo Mi Rey",
    presentation: "V1",
    key: "",
    sections: [{ kind: "verse", tag: "V1", label: "Estrofa 1", order: 1, lines: ["Cristo vive"] }],
    plainText: "Cristo vive"
  },
  {
    id: "normal:21-bellas-palabras",
    collection: "normal",
    number: 21,
    suffix: "",
    slug: "21-bellas-palabras",
    title: "BELLAS PALABRAS DE VIDA",
    displayTitle: "Bellas Palabras De Vida",
    presentation: "V1",
    key: "",
    sections: [{ kind: "verse", tag: "V1", label: "Estrofa 1", order: 1, lines: ["Oh, cántamelas otra vez. Habla Jesús, Señor."] }],
    plainText: "Oh, cántamelas otra vez. Habla Jesús, Señor."
  },
  {
    id: "normal:95-cuando-andemos-con-dios",
    collection: "normal",
    number: 95,
    suffix: "",
    slug: "95-cuando-andemos-con-dios",
    title: "CUANDO ANDEMOS CON DIOS",
    displayTitle: "Cuando Andemos Con Dios",
    presentation: "V1",
    key: "",
    sections: [
      {
        kind: "verse",
        tag: "V1",
        label: "Estrofa 1",
        order: 1,
        lines: ["Nuestra senda Florida será:", "Si acatamos su ley, Él será nuestro Rey,", "Y con Él reinaremos allá."]
      }
    ],
    plainText: "Nuestra senda Florida será:\nSi acatamos su ley, Él será nuestro Rey,\nY con Él reinaremos allá."
  },
  {
    id: "normal:96-el-es-el-rey",
    collection: "normal",
    number: 96,
    suffix: "",
    slug: "96-el-es-el-rey",
    title: "EL ES EL REY",
    displayTitle: "El Es El Rey",
    presentation: "V1",
    key: "",
    sections: [
      {
        kind: "verse",
        tag: "V1",
        label: "Estrofa 1",
        order: 1,
        lines: ["Él es el Rey de mi vida.", "Entonces Jesús nos guía."]
      }
    ],
    plainText: "Él es el Rey de mi vida.\nEntonces Jesús nos guía."
  }
];


function makeHymn(number: number, suffix = ""): Hymn {
  return { ...hymns[0], id: `normal:${number}${suffix}`, number, suffix, title: `HIMNO ${suffix}`, sections: [] };
}

describe("searchHymns", () => {
  const index = buildSearchIndex(hymns);
  const ids = (query: string) => searchHymns(index, query).map((result) => result.hymn.id);

  it("matches title text without accents", () => {
    expect(ids("mas alla")[0]).toBe("normal:1-mas-alla-del-sol");
  });

  it("returns nothing for an empty query", () => {
    expect(ids("  ¿? ")).toEqual([]);
  });

  it("lists the exact number first, then suffixes, then longer numbers", () => {
    const numbers = buildSearchIndex([makeHymn(130), makeHymn(13, "A"), makeHymn(13)]);

    expect(searchHymns(numbers, "13").map((result) => result.hymn.id)).toEqual([
      "normal:13",
      "normal:13A",
      "normal:130"
    ]);
  });

  it("puts the preferred collection first when both have the number", () => {
    const special: Hymn = { ...makeHymn(3), id: "special:3", collection: "special", title: "A" };
    const numbers = buildSearchIndex([special, makeHymn(3)]);
    const order = (preferred?: "special") => searchHymns(numbers, "3", preferred).map((result) => result.hymn.id);

    expect(order()).toEqual(["normal:3", "special:3"]);
    expect(order("special")).toEqual(["special:3", "normal:3"]);
  });

  it("finds suffixed numbers, including ordinal suffixes", () => {
    const numbers = buildSearchIndex([makeHymn(114, "A"), makeHymn(261, "ª")]);

    expect(searchHymns(numbers, "114a").map((result) => result.hymn.id)).toEqual(["normal:114A"]);
    expect(searchHymns(numbers, "261").map((result) => result.hymn.id)).toEqual(["normal:261ª"]);
  });

  it("matches a word that is still being typed", () => {
    expect(ids("mans")).toContain("normal:1-mas-alla-del-sol");
  });

  it("does not match short words inside larger words", () => {
    expect(ids("el es el rey")).toContain("normal:96-el-es-el-rey");
    expect(ids("el es el rey")).not.toContain("normal:95-cuando-andemos-con-dios");
  });

  it("matches a phrase that spans two lines", () => {
    expect(ids("de mi vida entonces jesus")).toEqual(["normal:96-el-es-el-rey"]);
  });

  it("highlights the matching words and keeps the original spelling", () => {
    const result = searchHymns(index, "cantamelas jesus senor")[0];

    expect(result.lyricSnippet?.lines[0].filter((part) => part.highlighted).map((part) => part.text)).toEqual([
      "cántamelas",
      "Jesús",
      "Señor"
    ]);
  });
});
