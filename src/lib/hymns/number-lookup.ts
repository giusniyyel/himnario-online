import type { HymnCollection, HymnListItem } from "./types";

/** Hymns printed under `entry` in a collection, including suffixed ones (133A, 133B). */
export function findByNumber(hymns: HymnListItem[], collection: HymnCollection, entry: string) {
  const number = Number(entry);

  if (!entry || !Number.isInteger(number)) {
    return [];
  }

  return hymns.filter((hymn) => hymn.collection === collection && hymn.number === number);
}

export function getMaxNumber(hymns: HymnListItem[], collection: HymnCollection) {
  return hymns.reduce((max, hymn) => (hymn.collection === collection ? Math.max(max, hymn.number) : max), 0);
}
