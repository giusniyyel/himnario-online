"use client";

import { Search, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { HymnList } from "@/components/hymn/HymnList";
import { HymnRow } from "@/components/hymn/HymnRow";
import { useHymns } from "@/hooks/use-hymns";
import { toHymnListItem } from "@/lib/hymns/list-item";
import { buildSearchIndex, searchHymns } from "@/lib/hymns/search";

const PAGE_SIZE = 30;

// Survives leaving for a hymn and coming back, along with how far the list was expanded.
const expanded = { query: "", limit: PAGE_SIZE };

export function SearchPage() {
  const urlQuery = useSearchParams().get("q") ?? "";
  const [query, setQuery] = useState(urlQuery);
  const [limit, setLimit] = useState(() => (expanded.query === urlQuery ? expanded.limit : PAGE_SIZE));
  const writtenQuery = useRef(urlQuery);
  const inputRef = useRef<HTMLInputElement>(null);
  const { hymns, failed, retry } = useHymns();
  const deferredQuery = useDeferredValue(query);
  const index = useMemo(() => (hymns ? buildSearchIndex(hymns) : null), [hymns]);
  const results = useMemo(() => (index ? searchHymns(index, deferredQuery) : []), [index, deferredQuery]);
  const sourceHref = getSearchHref(query);

  // Follow navigations to another ?q=, but not the URL updates made while typing.
  useEffect(() => {
    if (urlQuery !== writtenQuery.current) {
      writtenQuery.current = urlQuery;
      queueMicrotask(() => setQuery(urlQuery));
    }
  }, [urlQuery]);

  // Ready to type on an empty search. With results on screen, focusing would jump the scroll and open the keyboard.
  useEffect(() => {
    if (!writtenQuery.current) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, []);

  function writeUrl(value: string) {
    writtenQuery.current = value.trim();
    window.history.replaceState(window.history.state, "", getSearchHref(value));
  }

  function change(value: string) {
    setQuery(value);
    setLimit(PAGE_SIZE);
    writeUrl(value);
  }

  return (
    <div className="mx-auto max-w-[640px] space-y-5">
      <h1 className="sr-only">Buscar himnos</h1>

      <form role="search" onSubmit={(event) => event.preventDefault()} className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 size-6 -translate-y-1/2 text-[var(--highlight)]"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => change(event.target.value)}
          ref={inputRef}
          autoComplete="off"
          aria-label="Buscar himnos"
          placeholder="Número, título o una frase..."
          className="search-input h-14 w-full rounded-full bg-[var(--surface-lowest)] pl-12 pr-14 text-base shadow-sm ring-1 ring-[var(--outline-variant)]"
        />
        {query ? (
          <button
            type="button"
            aria-label="Limpiar búsqueda"
            onClick={() => change("")}
            className="absolute right-2 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        ) : null}
      </form>

      {failed ? (
        <button type="button" onClick={retry} className="min-h-12 w-full rounded-xl bg-[var(--surface-low)] font-bold">
          No se pudo cargar el himnario. Reintentar
        </button>
      ) : (
        <p role="status" className="text-sm text-[var(--on-surface-variant)]">
          {getStatus(query.trim(), results.length, index !== null)}
        </p>
      )}

      {results.length > 0 ? (
        <HymnList label="Resultados">
          {results.slice(0, limit).map((result) => (
            <HymnRow
              key={result.hymn.id}
              hymn={toHymnListItem(result.hymn)}
              lyricSnippet={result.lyricSnippet}
              source={{ type: "search", sourceHref }}
            />
          ))}
        </HymnList>
      ) : null}

      {results.length > limit ? (
        <button
          type="button"
          onClick={() => {
            Object.assign(expanded, { query: query.trim(), limit: limit + PAGE_SIZE });
            setLimit(limit + PAGE_SIZE);
          }}
          className="min-h-12 w-full rounded-xl bg-[var(--surface-low)] text-sm font-bold"
        >
          Mostrar más
        </button>
      ) : null}
    </div>
  );
}

function getSearchHref(query: string) {
  const trimmed = query.trim();

  return trimmed ? `/buscar?${new URLSearchParams({ q: trimmed }).toString()}` : "/buscar";
}

function getStatus(query: string, count: number, ready: boolean) {
  if (!query) {
    return "Busca por número, título o una frase de la letra.";
  }

  if (!ready) {
    return "Cargando himnario…";
  }

  if (count === 0) {
    return `No encontramos himnos para “${query}”.`;
  }

  return `${count} resultado${count === 1 ? "" : "s"}`;
}
