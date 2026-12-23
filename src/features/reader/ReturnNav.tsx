"use client";

import { useEffect, useState } from "react";
import type { Hymn } from "@/lib/hymns/types";
import { getHymnPath } from "@/lib/hymns/urls";
import { readReturnNavigationIntent } from "@/services/local-storage/return-navigation";
import { type HymnReturnTarget, ReaderReturnLink } from "./ReaderReturnLink";
import { getReturnTargetFrom } from "./return-target";

export function ReturnNav({ hymn, fallback }: { hymn: Pick<Hymn, "collection" | "slug">; fallback: HymnReturnTarget }) {
  const [target, setTarget] = useState(fallback);
  const { collection, slug } = hymn;

  useEffect(() => {
    queueMicrotask(() => {
      const intent = readReturnNavigationIntent();

      if (intent) {
        setTarget({
          ...getReturnTargetFrom({ collection }, intent.source, intent.sourceHref),
          preferHistory: intent.targetHref.split("?")[0] === getHymnPath({ collection, slug })
        });
      }
    });
  }, [collection, slug]);

  return <ReaderReturnLink target={target} />;
}
