import type { Hymn } from "./types";

export function buildHymnCopyText(hymn: Hymn) {
  const titleLine = `${hymn.number}${hymn.suffix} ${hymn.displayTitle}`;
  const sectionsText = hymn.sections
    .map((section) => `${section.label}\n${section.lines.join("\n")}`)
    .join("\n\n");

  return `${titleLine}\n\n${sectionsText}`;
}

export function buildHymnCopyHtml(text: string) {
  const escaped = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  return `<div style="text-align:left;white-space:pre-wrap;font-weight:normal;font-style:normal">${escaped}</div>`;
}
