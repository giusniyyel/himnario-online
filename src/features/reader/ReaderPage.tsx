import { collections } from "@/lib/hymns/data";
import { toHymnListItem } from "@/lib/hymns/list-item";
import type { Hymn } from "@/lib/hymns/types";
import { Lyrics } from "./Lyrics";
import { ReaderBar } from "./ReaderBar";
import { type HymnReturnTarget } from "./ReaderReturnLink";
import { ReaderTools } from "./ReaderTools";
import { ReturnNav } from "./ReturnNav";

export function ReaderPage({
  hymn,
  returnTarget,
  previous,
  next
}: {
  hymn: Hymn;
  returnTarget: HymnReturnTarget;
  previous: Hymn | null;
  next: Hymn | null;
}) {
  return (
    <article className="mx-auto max-w-[640px] space-y-4">
      <div className="flex">
        <ReturnNav key={hymn.id} hymn={hymn} fallback={returnTarget} />
      </div>

      <ReaderTools hymn={hymn} />

      <div className="rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-lowest)] px-5 py-6 shadow-sm sm:px-8">
        <header className="mb-7 space-y-1 border-b border-[var(--outline-variant)] pb-5 text-center">
          <p
            className={`lyric-font text-5xl font-bold tabular-nums ${
              hymn.collection === "special" ? "text-[var(--secondary)]" : "text-[var(--accent)]"
            }`}
          >
            {hymn.number}
            {hymn.suffix}
          </p>
          <h1 className="lyric-font text-2xl font-bold leading-tight md:text-3xl">{hymn.displayTitle}</h1>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--on-surface-variant)]">
            {collections[hymn.collection].label}
            {hymn.key ? ` · Nota ${hymn.key}` : ""}
          </p>
        </header>

        <Lyrics hymn={hymn} />
      </div>

      <ReaderBar
        collection={hymn.collection}
        previous={previous ? toHymnListItem(previous) : null}
        next={next ? toHymnListItem(next) : null}
      />
    </article>
  );
}
