import { buildHymnCopyHtml } from "@/lib/hymns/copy-text";

export async function writeUnformattedClipboard(plainText: string) {
  if (typeof ClipboardItem !== "undefined" && typeof navigator.clipboard?.write === "function") {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/plain": Promise.resolve(new Blob([plainText], { type: "text/plain" })),
          "text/html": Promise.resolve(new Blob([buildHymnCopyHtml(plainText)], { type: "text/html" }))
        })
      ]);
      return;
    } catch {
      // Some browsers reject HTML clipboard items.
    }
  }

  await navigator.clipboard.writeText(plainText);
}
