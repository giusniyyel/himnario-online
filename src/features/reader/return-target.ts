import { collections } from "@/lib/hymns/data";
import type { Hymn } from "@/lib/hymns/types";
import type { ReturnNavigationSource } from "@/services/local-storage/return-navigation";
import type { HymnReturnTarget } from "./ReaderReturnLink";

const sourceLabels = {
  home: "Inicio",
  favorites: "Favoritos",
  search: "Buscar",
  service: "Mi culto"
} as const;

export function getReturnTargetFrom(
  hymn: Pick<Hymn, "collection">,
  source: ReturnNavigationSource,
  sourceHref: string
): HymnReturnTarget {
  return {
    href: sourceHref,
    label: source !== "catalog" ? sourceLabels[source] : sourceHref === "/indice" ? "Índice" : collections[hymn.collection].label,
    source,
    preferHistory: true
  };
}
