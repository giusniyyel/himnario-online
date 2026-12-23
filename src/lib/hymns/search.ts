import { normalizeSearchText } from "./normalize";
import type { Hymn, HymnCollection, SearchHighlightPart, SearchResult } from "./types";

type IndexedHymn = {
  hymn: Hymn;
  number: string;
  title: string;
  /** Each lyric line with the next one, so a remembered phrase can span two lines. */
  lines: Array<{ sectionIndex: number; lineIndex: number; text: string; pair: string }>;
};

export type SearchIndex = IndexedHymn[];

const NUMBER_QUERY = /^\d+[a-z]?$/;

/** Normalizing 400 hymns is the slow part, so it happens once. */
export function buildSearchIndex(hymns: Hymn[]): SearchIndex {
  return hymns.map((hymn) => ({
    hymn,
    number: normalizeSearchText(`${hymn.number}${hymn.suffix}`),
    title: normalizeSearchText(hymn.title),
    lines: hymn.sections.flatMap((section, sectionIndex) => {
      const normalized = section.lines.map(normalizeSearchText);

      return normalized.map((text, lineIndex) => ({
        sectionIndex,
        lineIndex,
        text,
        pair: `${text} ${normalized[lineIndex + 1] ?? ""}`.trim()
      }));
    })
  }));
}

/**
 * Results ordered by: exact number, other numbers, title, lyrics. Accents and case are ignored.
 * Both collections are numbered from 1, so `preferred` decides which "3" comes first.
 */
export function searchHymns(
  index: SearchIndex,
  rawQuery: string,
  preferred: HymnCollection = "normal"
): SearchResult[] {
  const query = normalizeSearchText(rawQuery);

  if (!query) {
    return [];
  }

  if (NUMBER_QUERY.test(query)) {
    return index
      .filter((entry) => entry.number.startsWith(query))
      .map((entry) => ({ entry, rank: getNumberRank(entry, query) }))
      .sort(
        (a, b) =>
          a.rank - b.rank ||
          Number(a.entry.hymn.collection !== preferred) - Number(b.entry.hymn.collection !== preferred) ||
          compareHymns(a.entry.hymn, b.entry.hymn)
      )
      .map(({ entry }) => ({ hymn: entry.hymn, lyricSnippet: null }));
  }

  const terms = query.split(" ");

  return index
    .map((entry) => {
      const inTitle = matches(entry.title, query, terms);
      // A line that matches by itself wins over one that needs the following line.
      const line =
        entry.lines.find((candidate) => matches(candidate.text, query, terms)) ??
        entry.lines.find((candidate) => matches(candidate.pair, query, terms));

      if (!inTitle && !line) {
        return null;
      }

      const rank = inTitle ? (entry.title.startsWith(query) ? 0 : 1) : ` ${line?.pair} `.includes(` ${query}`) ? 2 : 3;

      return { entry, rank, line };
    })
    .filter((result) => result !== null)
    .sort((a, b) => a.rank - b.rank || compareHymns(a.entry.hymn, b.entry.hymn))
    .map(({ entry, line }) => ({
      hymn: entry.hymn,
      lyricSnippet: line ? createSnippet(entry.hymn, line.sectionIndex, line.lineIndex, terms) : null
    }));
}

function getNumberRank(entry: IndexedHymn, query: string) {
  if (entry.number === query) {
    return 0;
  }

  // 133A and 133B come right after 133, before 1330.
  return String(entry.hymn.number) === query ? 1 : 2;
}

function compareHymns(a: Hymn, b: Hymn) {
  return a.number - b.number || a.suffix.localeCompare(b.suffix, "es") || a.title.localeCompare(b.title, "es");
}

/** The phrase as typed, or every word; the last word may still be half typed. */
function matches(value: string, query: string, terms: string[]) {
  const padded = ` ${value} `;

  if (padded.includes(` ${query}`)) {
    return true;
  }

  return terms.every((term, index) => padded.includes(index === terms.length - 1 ? ` ${term}` : ` ${term} `));
}

function createSnippet(hymn: Hymn, sectionIndex: number, lineIndex: number, terms: string[]) {
  const section = hymn.sections[sectionIndex];

  return {
    sectionLabel: section.label,
    lines: section.lines.slice(lineIndex, lineIndex + 2).map((line) => highlightLine(line, terms))
  };
}

function highlightLine(line: string, terms: string[]): SearchHighlightPart[] {
  const lastTerm = terms[terms.length - 1];

  return line
    .split(/([\p{L}\p{M}\p{N}]+)/u)
    .filter(Boolean)
    .reduce<SearchHighlightPart[]>((parts, piece) => {
      const word = normalizeSearchText(piece);
      const highlighted = word !== "" && (terms.includes(word) || word.startsWith(lastTerm));
      const previous = parts.at(-1);

      if (previous && previous.highlighted === highlighted) {
        previous.text += piece;
      } else {
        parts.push({ text: piece, highlighted });
      }

      return parts;
    }, []);
}
