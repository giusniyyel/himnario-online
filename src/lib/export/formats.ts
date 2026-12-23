import { getSungSections } from "@/lib/hymns/presentation";
import type { Hymn } from "@/lib/hymns/types";

export type ExportFormat = "opensong" | "openlyrics" | "text";

export const EXPORT_FORMATS: Record<
  ExportFormat,
  { label: string; programs: string; extension: string; mime: string; build: (hymn: Hymn) => string }
> = {
  opensong: {
    label: "OpenSong",
    programs: "OpenSong, OpenLP, Quelea",
    // OpenSong keeps its songs in files without an extension.
    extension: "",
    mime: "application/octet-stream",
    build: toOpenSong
  },
  openlyrics: {
    label: "OpenLyrics (XML)",
    programs: "OpenLP, Quelea",
    extension: ".xml",
    mime: "application/xml",
    build: toOpenLyrics
  },
  text: {
    label: "Texto (.txt)",
    programs: "EasyWorship, ProPresenter, Holyrics",
    extension: ".txt",
    mime: "text/plain;charset=utf-8",
    build: toPlainText
  }
};

export function toOpenSong(hymn: Hymn) {
  const tags = new Set(hymn.sections.map((section) => section.tag));
  const presentation = getSungSections(hymn)
    .map((section) => section.tag)
    .filter((tag) => tags.has(tag))
    .join(" ");
  // A leading space marks a lyric line; without it "." would read as chords and ";" as a comment.
  const lyrics = hymn.sections
    .map((section) => [`[${section.tag}]`, ...section.lines.map((line) => ` ${line}`)].join("\n"))
    .join("\n\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<song>
  <title>${escapeXml(`${hymn.number}${hymn.suffix} ${hymn.title}`)}</title>
  <author></author>
  <hymn_number>${escapeXml(`${hymn.number}${hymn.suffix}`)}</hymn_number>
  <presentation>${escapeXml(presentation)}</presentation>
  <key>${escapeXml(hymn.key)}</key>
  <lyrics>${escapeXml(lyrics)}</lyrics>
</song>
`;
}

export function toOpenLyrics(hymn: Hymn) {
  const verseOrder = getSungSections(hymn)
    .map((section) => section.tag.toLowerCase())
    .join(" ");
  const verses = hymn.sections
    .map(
      (section) => `    <verse name="${escapeXml(section.tag.toLowerCase())}">
      <lines>${section.lines.map(escapeXml).join("<br/>")}</lines>
    </verse>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<song xmlns="http://openlyrics.info/namespace/2009/song" version="0.9" createdIn="Himnario Rayos de Esperanza">
  <properties>
    <titles>
      <title>${escapeXml(`${hymn.number}${hymn.suffix} ${hymn.displayTitle}`)}</title>
    </titles>
    <verseOrder>${escapeXml(verseOrder)}</verseOrder>
    <songbooks>
      <songbook name="${escapeXml(getSongbookName(hymn))}" entry="${escapeXml(`${hymn.number}${hymn.suffix}`)}"/>
    </songbooks>
  </properties>
  <lyrics>
${verses}
  </lyrics>
</song>
`;
}

/** One blank-line-separated block per slide, in the order it is sung. */
export function toPlainText(hymn: Hymn) {
  const slides = getSungSections(hymn).map((section) => section.lines.join("\n"));

  return `${[`${hymn.number}${hymn.suffix} ${hymn.displayTitle}`, ...slides].join("\n\n")}\n`;
}

export function getSongbookName(hymn: Pick<Hymn, "collection">) {
  return hymn.collection === "special" ? "Himnos Especiales" : "Himnos Normales";
}

function escapeXml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
