import type { Hymn, HymnCollection } from "./types";

export function getHymnPath(hymn: Pick<Hymn, "collection" | "slug">) {
  return `/himno/${hymn.collection}/${hymn.slug}`;
}

export function getCollectionPath(collection: HymnCollection) {
  return `/coleccion/${collection}`;
}

export function getCollectionPageHref(collection: HymnCollection, page: number) {
  const pathname = getCollectionPath(collection);

  return page <= 1 ? pathname : `${pathname}/${page}`;
}

export function getHymnOgImagePath(hymn: Pick<Hymn, "collection" | "slug">) {
  return `${getHymnPath(hymn)}/opengraph-image`;
}
