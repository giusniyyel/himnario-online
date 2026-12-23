"use client";

import { Search, X } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { HymnList } from "@/components/hymn/HymnList";
import { HymnRow } from "@/components/hymn/HymnRow";
import { useHymns } from "@/hooks/use-hymns";
import { useOpenHymn } from "@/hooks/use-open-hymn";
import { toHymnListItem } from "@/lib/hymns/list-item";
import { buildSearchIndex, searchHymns } from "@/lib/hymns/search";
import type { HymnCollection } from "@/lib/hymns/types";
import { getHymnPath } from "@/lib/hymns/urls";
import { loadHymns } from "@/services/hymn-data/load-hymns";

const PAGE_SIZE = 30;

// Survives leaving for a hymn and coming back, along with how far the list was expanded.
const expanded = { query: "", limit: PAGE_SIZE };

/** One box for a hymn number, a title or a line of the lyrics. */
export function HymnFinder({
  initialQuery = "",
  onQueryChange,
  onSelect,
  focusOnMount,
  preferred = "normal",
  cover,
  children
}: {
  initialQuery?: string;
  onQueryChange?: (query: string) => void;
  /** Replaces the default way of opening a result. */
  onSelect?: (href: string) => void;
  /** `desktop` skips touch screens, where focusing would cover the page with the keyboard. */
  focusOnMount?: "always" | "desktop";
  /** The collection listed first when both have the typed number. */
  preferred?: HymnCollection;
  /** Turns the box into a book cover with this title, which gives way to the results while searching. */
  cover?: ReactNode;
  /** Shown while the box is empty. */
  children?: ReactNode;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [wanted, setWanted] = useState(Boolean(initialQuery) || focusOnMount === "always");
  const [limit, setLimit] = useState(() => (expanded.query === initialQuery ? expanded.limit : PAGE_SIZE));
  const inputRef = useRef<HTMLInputElement>(null);
  const openHymn = useOpenHymn();
  const { hymns, failed, retry } = useHymns(wanted || Boolean(query));
  const deferredQuery = useDeferredValue(query);
  const index = useMemo(() => (hymns ? buildSearchIndex(hymns) : null), [hymns]);
  const results = useMemo(() => (index ? searchHymns(index, deferredQuery, preferred) : []), [index, deferredQuery, preferred]);
  const trimmed = query.trim();
  const source = trimmed
    ? { type: "search" as const, sourceHref: `/?${new URLSearchParams({ q: trimmed }).toString()}` }
    : { type: "home" as const, sourceHref: "/" };

  useEffect(() => {
    // With results already on screen, focusing would jump the scroll position.
    if (!focusOnMount || initialQuery) {
      return;
    }

    if (focusOnMount === "desktop" && !window.matchMedia("(pointer: fine)").matches) {
      return;
    }

    // A dialog opens after its content mounts, so wait a frame.
    const frame = requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, [focusOnMount, initialQuery]);

  function change(value: string) {
    setQuery(value);
    setLimit(PAGE_SIZE);
    onQueryChange?.(value);
  }

  /** Enter opens the first result, even if the hymnal is still loading when it is pressed. */
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      const first = searchHymns(index ?? buildSearchIndex(await loadHymns()), query, preferred)[0];

      if (first) {
        const href = getHymnPath(first.hymn);

        if (onSelect) {
          onSelect(href);
        } else {
          openHymn(href, source);
        }
      }
    } catch {
      retry();
    }
  }

  return (
    <div className="space-y-4">
      <div className={cover ? `cover-band ${trimmed ? "pb-4" : "pb-8 pt-4"}` : undefined}>
        {cover ? <div className={trimmed ? "sr-only" : "mb-6 text-center"}>{cover}</div> : null}
        <form role="search" action="/" onSubmit={submit} className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 size-6 -translate-y-1/2 text-[var(--highlight)]"
          />
          <input
            ref={inputRef}
            type="search"
            name="q"
            value={query}
            onChange={(event) => change(event.target.value)}
            onFocus={() => setWanted(true)}
            autoComplete="off"
            enterKeyHint="go"
            aria-label="Buscar himnos"
            placeholder="Número, título o letra..."
            className="search-input h-14 w-full rounded-full bg-[var(--surface-lowest)] text-[var(--on-surface)] pl-12 pr-14 text-base shadow-sm ring-1 ring-[var(--outline-variant)]"
          />
          {query ? (
            <button
              type="button"
              aria-label="Limpiar búsqueda"
              onClick={() => {
                change("");
                inputRef.current?.focus();
              }}
              className="absolute right-2 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          ) : null}
        </form>
      </div>

      {!trimmed ? (
        children
      ) : (
        <>
          {failed ? (
            <button
              type="button"
              onClick={retry}
              className="min-h-12 w-full rounded-xl bg-[var(--surface-low)] font-bold"
            >
              No se pudo cargar el himnario. Reintentar
            </button>
          ) : (
            <p role="status" className="text-sm text-[var(--on-surface-variant)]">
              {getStatus(trimmed, results.length, index !== null)}
            </p>
          )}

          {results.length > 0 ? (
            <HymnList label="Resultados">
              {results.slice(0, limit).map((result) => (
                <HymnRow
                  key={result.hymn.id}
                  hymn={toHymnListItem(result.hymn)}
                  lyricSnippet={result.lyricSnippet}
                  source={source}
                  onSelect={onSelect}
                />
              ))}
            </HymnList>
          ) : null}

          {results.length > limit ? (
            <button
              type="button"
              onClick={() => {
                Object.assign(expanded, { query: trimmed, limit: limit + PAGE_SIZE });
                setLimit(limit + PAGE_SIZE);
              }}
              className="min-h-12 w-full rounded-xl bg-[var(--surface-low)] text-sm font-bold"
            >
              Mostrar más
            </button>
          ) : null}
        </>
      )}
    </div>
  );
}

function getStatus(query: string, count: number, ready: boolean) {
  if (!ready) {
    return "Cargando himnario…";
  }

  if (count === 0) {
    return `No encontramos himnos para “${query}”.`;
  }

  return `${count} resultado${count === 1 ? "" : "s"}`;
}
