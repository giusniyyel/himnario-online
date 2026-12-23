import { buildHymnCopyHtml, buildHymnCopyText } from "./copy-text";
import type { Hymn } from "./types";

const hymn: Hymn = {
  id: "normal:1-mas-alla-del-sol",
  collection: "normal",
  number: 1,
  suffix: "",
  slug: "1-mas-alla-del-sol",
  title: "MÁS ALLÁ DEL SOL",
  displayTitle: "Más Allá Del Sol",
  presentation: "V1 C",
  key: "",
  sections: [
    {
      kind: "verse",
      tag: "V1",
      label: "Estrofa 1",
      order: 1,
      lines: ["Aunque en esta vida no tengo riquezas,", "Sé que allá en la gloria tengo mi mansión:"]
    },
    {
      kind: "chorus",
      tag: "C",
      label: "Coro",
      order: 2,
      lines: ["//Mas allá del sol, más allá del sol,", "Yo tengo un hogar,"]
    }
  ],
  plainText: "Aunque en esta vida no tengo riquezas,"
};

describe("buildHymnCopyText", () => {
  it("includes title, section labels, and lyric line breaks", () => {
    expect(buildHymnCopyText(hymn)).toBe(
      [
        "1 Más Allá Del Sol",
        "",
        "Estrofa 1",
        "Aunque en esta vida no tengo riquezas,",
        "Sé que allá en la gloria tengo mi mansión:",
        "",
        "Coro",
        "//Mas allá del sol, más allá del sol,",
        "Yo tengo un hogar,"
      ].join("\n")
    );
  });

  it("includes the hymn number suffix in the title line", () => {
    expect(buildHymnCopyText({ ...hymn, number: 12, suffix: "A", displayTitle: "Himno" })).toMatch(/^12A Himno\n/);
  });
});

describe("buildHymnCopyHtml", () => {
  const html = buildHymnCopyHtml("Estrofa 1\nLínea A\n\nCoro\nLínea B & <C>");

  it("forces left alignment and preserves line breaks without rich formatting", () => {
    expect(html).toContain('text-align:left');
    expect(html).toContain("white-space:pre-wrap");
    expect(html).toContain("font-weight:normal");
    expect(html).toContain("font-style:normal");
    expect(html).toContain("Estrofa 1\nLínea A\n\nCoro\n");
    expect(html).not.toMatch(/text-align:\s*center/i);
    expect(html).not.toMatch(/<br\s*\/?>/i);
    expect(html).not.toMatch(/<\/?(h[1-6]|strong|b|em|i)\b/i);
  });

  it("escapes HTML special characters", () => {
    expect(html).toContain("Línea B &amp; &lt;C&gt;");
    expect(html).not.toContain("Línea B & <C>");
  });
});
