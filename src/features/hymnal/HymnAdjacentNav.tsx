import { ChevronLeft, ChevronRight } from "lucide-react";
import { OfflineAwareLink } from "@/components/navigation/OfflineAwareLink";
import type { Hymn } from "@/lib/hymns/types";
import { getHymnPath } from "@/lib/hymns/urls";

export function HymnAdjacentNav({ previous, next }: { previous: Hymn | null; next: Hymn | null }) {
  if (!previous && !next) {
    return null;
  }

  return (
    <nav aria-label="Himnos de la colección" className="grid grid-cols-2 gap-3">
      {previous ? (
        <OfflineAwareLink
          href={getHymnPath(previous)}
          className="flex min-h-16 items-center gap-2 rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-lowest)] px-4 py-3 text-left shadow-sm transition hover:bg-[var(--surface-low)]"
        >
          <ChevronLeft aria-hidden="true" className="size-5 shrink-0 text-[var(--accent)]" />
          <span className="min-w-0">
            <span className="block text-[10px] font-extrabold uppercase tracking-[0.16em] text-[var(--on-surface-variant)]">
              Anterior
            </span>
            <span className="block truncate text-sm font-bold text-[var(--on-surface)]">{previous.displayTitle}</span>
          </span>
        </OfflineAwareLink>
      ) : (
        <span />
      )}
      {next ? (
        <OfflineAwareLink
          href={getHymnPath(next)}
          className="flex min-h-16 items-center justify-end gap-2 rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-lowest)] px-4 py-3 text-right shadow-sm transition hover:bg-[var(--surface-low)]"
        >
          <span className="min-w-0">
            <span className="block text-[10px] font-extrabold uppercase tracking-[0.16em] text-[var(--on-surface-variant)]">
              Siguiente
            </span>
            <span className="block truncate text-sm font-bold text-[var(--on-surface)]">{next.displayTitle}</span>
          </span>
          <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-[var(--accent)]" />
        </OfflineAwareLink>
      ) : (
        <span />
      )}
    </nav>
  );
}
