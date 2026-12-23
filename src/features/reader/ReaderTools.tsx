"use client";

import { ALargeSmall, Check, Copy, Download, Heart, ListPlus, ListCheck, Share2 } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { DownloadSheet } from "@/components/export/DownloadSheet";
import { ReadingSettingsControls } from "@/components/preferences/ReadingSettingsControls";
import { Sheet } from "@/components/ui/Sheet";
import { useFavorites, useServiceList } from "@/hooks/use-user-data";
import { useWakeLock } from "@/hooks/use-wake-lock";
import { buildHymnCopyText } from "@/lib/hymns/copy-text";
import type { Hymn } from "@/lib/hymns/types";
import { addRecent, toggleFavorite, toggleServiceHymn } from "@/services/local-storage/user-preferences";
import { writeUnformattedClipboard } from "./write-unformatted-clipboard";

export function ReaderTools({ hymn }: { hymn: Hymn }) {
  const isFavorite = useFavorites().includes(hymn.id);
  const inList = useServiceList().includes(hymn.id);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  useWakeLock();

  useEffect(() => {
    addRecent(hymn.id);
  }, [hymn.id]);

  async function share() {
    const url = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({ title: hymn.displayTitle, text: `${hymn.number}${hymn.suffix} ${hymn.displayTitle}`, url });
      } else {
        await navigator.clipboard.writeText(url);
      }
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError")) {
        console.error("No se pudo compartir el himno", error);
      }
    }
  }

  async function copy() {
    try {
      await writeUnformattedClipboard(buildHymnCopyText(hymn));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      console.error("No se pudo copiar la letra", error);
    }
  }

  return (
    <>
      <div role="group" aria-label="Acciones del himno" className="grid grid-cols-6 gap-1">
        <Tool label="Letra" onClick={() => setSettingsOpen(true)}>
          <ALargeSmall aria-hidden="true" className="size-5" />
        </Tool>
        <Tool label="Favorito" pressed={isFavorite} onClick={() => toggleFavorite(hymn.id)}>
          <Heart aria-hidden="true" className={`size-5 ${isFavorite ? "fill-current text-[var(--secondary)]" : ""}`} />
        </Tool>
        <Tool label="Mi culto" pressed={inList} onClick={() => toggleServiceHymn(hymn.id)}>
          {inList ? (
            <ListCheck aria-hidden="true" className="size-5 text-[var(--secondary)]" />
          ) : (
            <ListPlus aria-hidden="true" className="size-5" />
          )}
        </Tool>
        <Tool label={copied ? "Copiado" : "Copiar"} onClick={copy}>
          {copied ? <Check aria-hidden="true" className="size-5" /> : <Copy aria-hidden="true" className="size-5" />}
        </Tool>
        <Tool label="Bajar" onClick={() => setDownloadOpen(true)}>
          <Download aria-hidden="true" className="size-5" />
        </Tool>
        <Tool label="Compartir" onClick={share}>
          <Share2 aria-hidden="true" className="size-5" />
        </Tool>
      </div>
      <span className="sr-only" role="status">
        {copied ? "Letra copiada al portapapeles" : ""}
      </span>

      <DownloadSheet
        open={downloadOpen}
        onClose={() => setDownloadOpen(false)}
        ids={[hymn.id]}
        name={`${hymn.number}${hymn.suffix} ${hymn.displayTitle}`}
      />

      <Sheet open={settingsOpen} onClose={() => setSettingsOpen(false)} title="Ajustes de lectura">
        <ReadingSettingsControls />
      </Sheet>
    </>
  );
}

function Tool({
  label,
  pressed,
  onClick,
  children
}: {
  label: string;
  pressed?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[0.7rem] font-semibold text-[var(--on-surface-variant)] hover:bg-[var(--surface-low)] aria-pressed:bg-[var(--surface-low)] aria-pressed:text-[var(--on-surface)]"
    >
      {children}
      {label}
    </button>
  );
}
