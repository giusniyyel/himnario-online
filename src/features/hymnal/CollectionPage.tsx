import { ChevronLeft, ChevronRight } from "lucide-react";
import { OfflineAwareLink } from "@/components/navigation/OfflineAwareLink";
import type { HymnCollection, HymnListItem } from "@/lib/hymns/types";
import { getCollectionPageHref } from "@/lib/hymns/urls";
import { HymnRow } from "@/components/hymn/HymnRow";
import { SearchField } from "@/components/search/SearchField";

type CollectionPagination = {
  currentPage: number;
  totalPages: number;
  startItem: number;
  endItem: number;
  collection: HymnCollection;
};

export function CollectionPage({
  collection,
  hymns,
  totalHymns,
  pagination
}: {
  collection: { id: HymnCollection; label: string; description: string };
  hymns: HymnListItem[];
  totalHymns: number;
  pagination: CollectionPagination;
}) {
  const sourceHref = getCollectionPageHref(pagination.collection, pagination.currentPage);

  return (
    <div className="space-y-7">
      <header className="space-y-3 py-2">
        <h1 className="text-4xl font-extrabold leading-tight tracking-normal text-[var(--accent)]">{collection.label}</h1>
        <div className="h-1 w-20 rounded-full bg-[var(--secondary-container)]" />
        <p className="text-sm text-[var(--on-surface-variant)]">{totalHymns} himnos disponibles sin conexión.</p>
      </header>

      <SearchField hiddenParams={{ modo: "todo" }} />

      <PaginationControls pagination={pagination} totalHymns={totalHymns} />

      <section className="space-y-3" aria-label={collection.label}>
        {hymns.map((hymn) => (
          <HymnRow
            key={hymn.id}
            hymn={hymn}
            source={{
              type: "catalog",
              sourceHref
            }}
          />
        ))}
      </section>

      <PaginationControls pagination={pagination} totalHymns={totalHymns} />
    </div>
  );
}

function PaginationControls({
  pagination,
  totalHymns
}: {
  pagination: CollectionPagination;
  totalHymns: number;
}) {
  if (pagination.totalPages <= 1) {
    return null;
  }

  const previousPage = pagination.currentPage - 1;
  const nextPage = pagination.currentPage + 1;
  const pageNumbers = Array.from({ length: pagination.totalPages }, (_, index) => index + 1);

  return (
    <nav
      aria-label="Paginación de himnos"
      className="flex flex-col gap-3 rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-lowest)] p-4 shadow-sm"
    >
      <p className="text-center text-xs font-extrabold uppercase tracking-[0.16em] text-[var(--on-surface-variant)]">
        {pagination.startItem}-{pagination.endItem} de {totalHymns}
      </p>

      <div className="flex items-center justify-between gap-2">
        <PaginationLink
          href={getCollectionPageHref(pagination.collection, previousPage)}
          disabled={pagination.currentPage === 1}
          label="Anterior"
          direction="previous"
        />
        <PaginationLink
          href={getCollectionPageHref(pagination.collection, nextPage)}
          disabled={pagination.currentPage === pagination.totalPages}
          label="Siguiente"
          direction="next"
        />
      </div>

      <ol className="flex flex-wrap items-center justify-center gap-1">
        {pageNumbers.map((page) => {
          const isCurrent = page === pagination.currentPage;
          const className = isCurrent
            ? "inline-flex size-9 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-extrabold text-[var(--on-accent)]"
            : "inline-flex size-9 items-center justify-center rounded-full text-xs font-bold text-[var(--on-surface-variant)] transition hover:bg-[var(--surface-high)]";

          return (
            <li key={page}>
              {isCurrent ? (
                <span aria-current="page" className={className}>
                  {page}
                </span>
              ) : (
                <OfflineAwareLink
                  href={getCollectionPageHref(pagination.collection, page)}
                  aria-label={`Página ${page}`}
                  className={className}
                >
                  {page}
                </OfflineAwareLink>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function PaginationLink({
  href,
  disabled,
  label,
  direction
}: {
  href: string;
  disabled: boolean;
  label: string;
  direction: "previous" | "next";
}) {
  const className = disabled
    ? "inline-flex size-12 items-center justify-center gap-2 rounded-full bg-[var(--surface-high)] text-sm font-bold text-[var(--outline)] opacity-70 sm:size-auto sm:min-h-11 sm:border sm:border-[var(--outline-variant)] sm:bg-transparent sm:px-4 sm:opacity-50"
    : "inline-flex size-12 items-center justify-center gap-2 rounded-full bg-[var(--accent)] text-sm font-bold text-[var(--on-accent)] shadow-sm transition active:scale-[0.99] sm:size-auto sm:min-h-11 sm:px-4";

  const content = (
    <>
      {direction === "previous" ? <ChevronLeft aria-hidden="true" className="size-6 sm:size-4" /> : null}
      <span className="sr-only sm:not-sr-only">{label}</span>
      {direction === "next" ? <ChevronRight aria-hidden="true" className="size-6 sm:size-4" /> : null}
    </>
  );

  if (disabled) {
    return (
      <span aria-disabled="true" className={className}>
        {content}
      </span>
    );
  }

  return (
    <OfflineAwareLink href={href} className={className}>
      {content}
    </OfflineAwareLink>
  );
}
