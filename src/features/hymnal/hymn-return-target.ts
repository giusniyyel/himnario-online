import { collections } from "@/lib/hymns/data";
import type { Hymn, SearchMode } from "@/lib/hymns/types";
import { getCollectionPageHref } from "@/lib/hymns/urls";
import type { HymnReturnTarget } from "./ReaderReturnLink";

const searchModes = new Set<SearchMode>(["todo", "titulos", "numeros", "letras"]);

const sourceLabels = {
  favorites: "Favoritos",
  search: "Buscar"
} as const;

export function getHymnReturnTarget(
  hymn: Hymn,
  params: {
    from?: string;
    modo?: string;
    pagina?: string;
    q?: string;
    sourceHref?: string;
  }
): HymnReturnTarget {
  const collection = collections[hymn.collection];

  if (params.from === "favorites") {
    return {
      href: params.sourceHref ?? "/favoritos",
      label: sourceLabels.favorites,
      source: "favorites",
      preferHistory: true
    };
  }

  if (params.from === "search") {
    return {
      href: params.sourceHref ?? getSearchReturnHref(params.q ?? "", params.modo),
      label: sourceLabels.search,
      source: "search",
      preferHistory: true
    };
  }

  if (params.from === "catalog") {
    return {
      href: params.sourceHref ?? getCollectionPageHref(hymn.collection, Number(params.pagina) || 1),
      label: collection.label,
      source: "catalog",
      preferHistory: true
    };
  }

  return {
    href: getCollectionPageHref(hymn.collection, 1),
    label: collection.label,
    source: "collection",
    preferHistory: false
  };
}

function getSearchReturnHref(query: string, mode: string | undefined) {
  const urlParams = new URLSearchParams();
  const safeMode = searchModes.has(mode as SearchMode) ? (mode as SearchMode) : "todo";

  if (query) {
    urlParams.set("q", query);
  }

  urlParams.set("modo", safeMode);

  return `/buscar?${urlParams.toString()}`;
}
