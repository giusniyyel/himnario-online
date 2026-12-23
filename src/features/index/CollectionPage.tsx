import { ChevronLeft, ChevronRight } from "lucide-react";
import { HymnList } from "@/components/hymn/HymnList";
import { HymnRow } from "@/components/hymn/HymnRow";
import { OfflineAwareLink } from "@/components/navigation/OfflineAwareLink";
import type { HymnCollection, HymnListItem } from "@/lib/hymns/types";
import { getCollectionPageHref } from "@/lib/hymns/urls";
import { IndexTabs } from "./IndexTabs";

export function CollectionPage({
  collection,
  hymns,
  currentPage,
  ranges
}: {
  collection: { id: HymnCollection; label: string };
  hymns: HymnListItem[];
  currentPage: number;
  /** One label per page, such as "25–48". */
  ranges: string[];
}) {
  const sourceHref = getCollectionPageHref(collection.id, currentPage);

  return (
    <div className="mx-auto max-w-[640px] space-y-5">
      <h1 className="lyric-font text-3xl font-bold text-[var(--accent)]">{collection.label}</h1>
      <IndexTabs active={collection.id} />

      <nav aria-label="Ir a los números">
        <ol className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {ranges.map((range, index) => (
            <li key={range}>
              <OfflineAwareLink
                href={getCollectionPageHref(collection.id, index + 1)}
                aria-current={index + 1 === currentPage ? "page" : undefined}
                className="flex min-h-11 items-center justify-center rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-lowest)] text-xs font-bold tabular-nums aria-[current=page]:border-[var(--accent)] aria-[current=page]:bg-[var(--accent)] aria-[current=page]:text-[var(--on-accent)]"
              >
                {range}
              </OfflineAwareLink>
            </li>
          ))}
        </ol>
      </nav>

      <HymnList label={collection.label}>
        {hymns.map((hymn) => (
          <HymnRow key={hymn.id} hymn={hymn} source={{ type: "catalog", sourceHref }} />
        ))}
      </HymnList>

      <nav aria-label="Páginas del índice" className="grid grid-cols-2 gap-3">
        {currentPage > 1 ? (
          <PageLink href={getCollectionPageHref(collection.id, currentPage - 1)}>
            <ChevronLeft aria-hidden="true" className="size-5" /> Anterior
          </PageLink>
        ) : (
          <span />
        )}
        {currentPage < ranges.length ? (
          <PageLink href={getCollectionPageHref(collection.id, currentPage + 1)}>
            Siguiente <ChevronRight aria-hidden="true" className="size-5" />
          </PageLink>
        ) : null}
      </nav>
    </div>
  );
}

function PageLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <OfflineAwareLink
      href={href}
      className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-lowest)] text-sm font-bold"
    >
      {children}
    </OfflineAwareLink>
  );
}
