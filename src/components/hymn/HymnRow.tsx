"use client";

import type { MouseEvent } from "react";
import { useOpenHymn, type HymnSource } from "@/hooks/use-open-hymn";
import type { HymnListItem, SearchLyricSnippet } from "@/lib/hymns/types";
import { getHymnPath } from "@/lib/hymns/urls";
import { HymnNumberBadge } from "./HymnNumberBadge";
import { LyricSearchSnippet } from "./LyricSearchSnippet";

/** One line of the book's index: number, title, first line. */
export function HymnRow({
  hymn,
  lyricSnippet,
  source,
  onSelect
}: {
  hymn: HymnListItem;
  lyricSnippet?: SearchLyricSnippet | null;
  source?: HymnSource;
  /** Replaces the default way of opening the hymn. */
  onSelect?: (href: string) => void;
}) {
  const openHymn = useOpenHymn();
  const href = getHymnPath(hymn);

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    event.preventDefault();
    if (onSelect) {
      onSelect(href);
    } else {
      openHymn(href, source);
    }
  }

  return (
    <a
      href={href}
      onClick={handleClick}
      data-hymn-row
      className="flex min-h-16 items-center gap-4 px-4 py-3 hover:bg-[var(--surface-low)]"
    >
      <HymnNumberBadge hymn={hymn} />
      <span className="min-w-0 flex-1">
        <span className="lyric-font block truncate text-lg font-semibold">{hymn.displayTitle}</span>
        {lyricSnippet ? (
          <LyricSearchSnippet snippet={lyricSnippet} />
        ) : (
          <span className="block truncate text-sm text-[var(--on-surface-variant)]">{hymn.excerpt}</span>
        )}
      </span>
    </a>
  );
}
