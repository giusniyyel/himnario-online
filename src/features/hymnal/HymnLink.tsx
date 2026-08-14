"use client";

import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import type { MouseEvent } from "react";
import type { Hymn, SearchLyricSnippet } from "@/lib/hymns/types";
import { getHymnPath } from "@/lib/hymns/urls";
import { navigateOfflineAware } from "@/lib/offline-navigation";
import { writeReturnNavigationIntent } from "@/services/local-storage/return-navigation";
import { HymnNumberBadge } from "./HymnNumberBadge";
import { LyricSearchSnippet } from "./LyricSearchSnippet";

type HymnLinkSource =
  | { type: "catalog"; sourceHref: string }
  | { type: "favorites"; sourceHref: string }
  | { type: "search"; sourceHref: string };

const linkClassName =
  "group flex items-center gap-4 rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-lowest)] p-4 shadow-sm transition hover:bg-[var(--surface-low)] active:scale-[0.99]";

export function HymnLink({
  hymn,
  excerpt,
  lyricSnippet,
  source
}: {
  hymn: Hymn;
  excerpt?: string;
  lyricSnippet?: SearchLyricSnippet | null;
  source?: HymnLinkSource;
}) {
  const router = useRouter();
  const href = getHymnPath(hymn);
  const content = (
    <>
      <HymnNumberBadge hymn={hymn} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-base font-extrabold text-[var(--on-surface)]">{hymn.displayTitle}</span>
        {lyricSnippet ? (
          <LyricSearchSnippet snippet={lyricSnippet} />
        ) : (
          <span className="block truncate text-sm text-[var(--on-surface-variant)]">
            {excerpt || hymn.sections[0]?.lines[0] || "Himno"}
          </span>
        )}
      </span>
      <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-[var(--outline)] transition group-hover:text-[var(--accent)]" />
    </>
  );

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (!source || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    writeReturnNavigationIntent({
      source: source.type,
      sourceHref: source.sourceHref,
      targetHref: href
    });

    if (navigateOfflineAware(event, href)) {
      return;
    }

    event.preventDefault();
    router.push(href);
  }

  return (
    <a href={href} onClick={handleClick} className={linkClassName}>
      {content}
    </a>
  );
}
