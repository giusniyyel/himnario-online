"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { OfflineAwareLink } from "@/components/navigation/OfflineAwareLink";
import { Sheet } from "@/components/ui/Sheet";
import { EXPORT_FORMATS, type ExportFormat } from "@/lib/export/formats";
import { downloadHymns } from "@/services/hymn-data/download";

export function DownloadSheet({
  open,
  onClose,
  ids,
  name
}: {
  open: boolean;
  onClose: () => void;
  /** Hymns to download; `null` means the whole hymnal. */
  ids: string[] | null;
  name: string;
}) {
  const [status, setStatus] = useState<"idle" | "working" | "done" | "failed">("idle");

  async function download(format: ExportFormat) {
    setStatus("working");

    try {
      await downloadHymns(ids, format, `${name} - ${EXPORT_FORMATS[format].label}`);
      setStatus("done");
    } catch (error) {
      console.error("No se pudo descargar", error);
      setStatus("failed");
    }
  }

  return (
    <Sheet
      open={open}
      onClose={() => {
        setStatus("idle");
        onClose();
      }}
      title="Descargar para proyectar"
    >
      <p className="text-sm text-[var(--on-surface-variant)]">Elige el programa que proyecta la letra.</p>
      <ul className="space-y-2">
        {Object.entries(EXPORT_FORMATS).map(([format, info]) => (
          <li key={format}>
            <button
              type="button"
              disabled={status === "working"}
              onClick={() => download(format as ExportFormat)}
              className="flex min-h-16 w-full items-center gap-3 rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-low)] px-4 text-left disabled:opacity-50"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-extrabold">{info.label}</span>
                <span className="block text-sm text-[var(--on-surface-variant)]">{info.programs}</span>
              </span>
              <Download aria-hidden="true" className="size-5 shrink-0" />
            </button>
          </li>
        ))}
      </ul>
      <p role="status" className="text-sm font-bold">
        {status === "working" ? "Preparando…" : null}
        {status === "done" ? "Descarga lista." : null}
        {status === "failed" ? "No se pudo descargar. Intenta de nuevo." : null}
      </p>
      <OfflineAwareLink href="/exportar" className="inline-flex min-h-11 items-center text-sm font-bold underline">
        Cómo importar el archivo
      </OfflineAwareLink>
    </Sheet>
  );
}
