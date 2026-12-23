import type { Hymn } from "@/lib/hymns/types";

type HymnBadgeHymn = Pick<Hymn, "collection" | "number" | "suffix">;

const collectionLabels: Record<Hymn["collection"], string> = {
  normal: "Himno normal",
  special: "Himno especial"
};

/** The number as it is printed in the book. */
export function HymnNumberBadge({ hymn }: { hymn: HymnBadgeHymn }) {
  return (
    <span
      aria-label={`${collectionLabels[hymn.collection]} ${hymn.number}${hymn.suffix}`}
      className={`lyric-font w-14 shrink-0 text-right text-2xl font-bold tabular-nums ${
        hymn.collection === "special" ? "text-[var(--secondary)]" : "text-[var(--accent)]"
      }`}
    >
      {hymn.number}
      {hymn.suffix}
    </span>
  );
}
