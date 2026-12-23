import { normalizeSearchText } from "./normalize";
import type { HymnListItem } from "./types";

/** Titles grouped by first letter, ignoring accents and opening punctuation like ¡ and ¿. */
export function groupByInitial(hymns: HymnListItem[]) {
  const sorted = hymns
    .map((hymn) => ({ hymn, key: normalizeSearchText(hymn.displayTitle) }))
    .sort((a, b) => a.key.localeCompare(b.key, "es") || a.hymn.number - b.hymn.number);
  const groups = new Map<string, HymnListItem[]>();

  for (const { hymn, key } of sorted) {
    const first = key.charAt(0).toUpperCase();
    const letter = /[A-Z]/.test(first) ? first : "#";
    groups.set(letter, [...(groups.get(letter) ?? []), hymn]);
  }

  return Array.from(groups, ([letter, items]) => ({ letter, items }));
}
