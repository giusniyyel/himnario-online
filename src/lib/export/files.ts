import type { Hymn } from "@/lib/hymns/types";
import { EXPORT_FORMATS, getSongbookName, type ExportFormat } from "./formats";

export function getFileName(hymn: Hymn, format: ExportFormat) {
  const number = `${String(hymn.number).padStart(3, "0")}${hymn.suffix}`;

  return `${sanitizeFileName(`${number} ${hymn.displayTitle}`)}${EXPORT_FORMATS[format].extension}`;
}

export function sanitizeFileName(value: string) {
  return value
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[. ]+$/, "")
    .slice(0, 120);
}

/**
 * Archive paths and contents. An ordered list is numbered so it sorts in singing order;
 * the whole hymnal is split into one folder per collection.
 */
export function buildArchiveEntries(hymns: Hymn[], format: ExportFormat, layout: "ordered" | "collections") {
  const entries: Record<string, string> = {};

  hymns.forEach((hymn, index) => {
    const prefix =
      layout === "ordered" ? `${String(index + 1).padStart(2, "0")} - ` : `${getSongbookName(hymn)}/`;
    const name = getFileName(hymn, format);
    let path = `${prefix}${name}`;

    for (let copy = 2; path in entries; copy += 1) {
      const extension = EXPORT_FORMATS[format].extension;
      path = `${prefix}${name.slice(0, name.length - extension.length)} (${copy})${extension}`;
    }

    entries[path] = EXPORT_FORMATS[format].build(hymn);
  });

  return entries;
}
