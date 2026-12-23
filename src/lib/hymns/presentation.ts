import type { Hymn, HymnSection } from "./types";

/**
 * Sections in the order they are sung, following the OpenSong `presentation` string.
 * Source files often name sections that do not exist (usually a chorus); those are
 * skipped. If the result would drop a section, book order is used instead.
 */
export function getSungSections(hymn: Pick<Hymn, "presentation" | "sections">): HymnSection[] {
  const byTag = new Map(hymn.sections.map((section) => [section.tag, section]));
  const ordered = hymn.presentation
    .split(/\s+/)
    .map((token) => byTag.get(token.toUpperCase()))
    .filter((section): section is HymnSection => Boolean(section));
  const covered = new Set(ordered).size;

  return covered === byTag.size && covered === hymn.sections.length ? ordered : hymn.sections;
}

export function hasRepeatedSections(hymn: Pick<Hymn, "presentation" | "sections">) {
  return getSungSections(hymn).length > hymn.sections.length;
}
