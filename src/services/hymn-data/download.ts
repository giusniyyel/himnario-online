import { buildArchiveEntries, getFileName, sanitizeFileName } from "@/lib/export/files";
import { EXPORT_FORMATS, type ExportFormat } from "@/lib/export/formats";
import { loadHymns } from "./load-hymns";

/**
 * Builds the files in the browser, so it works offline. One id downloads the file itself,
 * several (or `null`, the whole hymnal) download a ZIP.
 */
export async function downloadHymns(ids: string[] | null, format: ExportFormat, name: string) {
  const all = await loadHymns();
  const byId = new Map(all.map((hymn) => [hymn.id, hymn]));
  const hymns = ids ? ids.map((id) => byId.get(id)).filter((hymn) => hymn !== undefined) : all;

  if (hymns.length === 0) {
    throw new Error("No hay himnos para descargar");
  }

  if (ids && hymns.length === 1) {
    const content = EXPORT_FORMATS[format].build(hymns[0]);
    save(new Blob([content], { type: EXPORT_FORMATS[format].mime }), getFileName(hymns[0], format));
    return;
  }

  const { strToU8, zipSync } = await import("fflate");
  const entries = buildArchiveEntries(hymns, format, ids ? "ordered" : "collections");
  const zip = zipSync(Object.fromEntries(Object.entries(entries).map(([path, text]) => [path, strToU8(text)])));
  save(new Blob([new Uint8Array(zip)], { type: "application/zip" }), `${sanitizeFileName(name)}.zip`);
}

function save(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
