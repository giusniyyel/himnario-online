export type HymnCollection = "normal" | "special";

export type HymnSectionKind = "verse" | "chorus" | "other";

export type HymnSection = {
  kind: HymnSectionKind;
  /** OpenSong tag from the source file, e.g. `V1`, `C`, `C2`. */
  tag: string;
  label: string;
  order: number;
  lines: string[];
};

export type Hymn = {
  id: string;
  collection: HymnCollection;
  number: number;
  suffix: string;
  slug: string;
  title: string;
  displayTitle: string;
  presentation: string;
  key: string;
  sections: HymnSection[];
  plainText: string;
};

export type HymnListItem = Pick<Hymn, "id" | "collection" | "number" | "suffix" | "slug" | "displayTitle"> & {
  excerpt: string;
};

export type SearchResult = {
  hymn: Hymn;
  lyricSnippet: SearchLyricSnippet | null;
};

export type SearchHighlightPart = {
  text: string;
  highlighted: boolean;
};

export type SearchLyricSnippet = {
  sectionLabel: string;
  lines: SearchHighlightPart[][];
};
