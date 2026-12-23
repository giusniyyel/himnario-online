"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { HymnFinder } from "@/components/search/HymnFinder";

/** Keeps the search in the URL (`/?q=`), so coming back from a hymn shows the same results. */
export function HomeFinder({ cover, children }: { cover: ReactNode; children: ReactNode }) {
  const urlQuery = useSearchParams().get("q") ?? "";
  const written = useRef(urlQuery);
  const [external, setExternal] = useState({ query: urlQuery, version: 0 });

  // A navigation to another `?q=` restarts the box; the URL updates made while typing do not.
  useEffect(() => {
    if (urlQuery !== written.current) {
      written.current = urlQuery;
      queueMicrotask(() => setExternal(({ version }) => ({ query: urlQuery, version: version + 1 })));
    }
  }, [urlQuery]);

  function writeUrl(query: string) {
    const trimmed = query.trim();
    written.current = trimmed;
    window.history.replaceState(
      window.history.state,
      "",
      trimmed ? `/?${new URLSearchParams({ q: trimmed }).toString()}` : "/"
    );
  }

  return (
    <HymnFinder
      key={external.version}
      initialQuery={external.query}
      onQueryChange={writeUrl}
      focusOnMount="desktop"
      cover={cover}
    >
      {children}
    </HymnFinder>
  );
}
