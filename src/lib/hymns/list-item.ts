import type { Hymn, HymnListItem } from "./types";

export function toHymnListItem(hymn: Hymn): HymnListItem {
  return {
    id: hymn.id,
    collection: hymn.collection,
    number: hymn.number,
    suffix: hymn.suffix,
    slug: hymn.slug,
    displayTitle: hymn.displayTitle,
    excerpt: hymn.sections[0]?.lines[0] ?? "Himno"
  };
}

export function toHymnListItems(hymns: Hymn[]) {
  return hymns.map(toHymnListItem);
}
