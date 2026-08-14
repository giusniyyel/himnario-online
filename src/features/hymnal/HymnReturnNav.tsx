"use client";

import { useEffect, useState } from "react";
import type { Hymn } from "@/lib/hymns/types";
import { getHymnPath } from "@/lib/hymns/urls";
import { readReturnNavigationIntent } from "@/services/local-storage/return-navigation";
import { getHymnReturnTarget } from "./hymn-return-target";
import { type HymnReturnTarget, ReaderReturnLink } from "./ReaderReturnLink";

export function HymnReturnNav({ hymn, fallback }: { hymn: Hymn; fallback: HymnReturnTarget }) {
  const [target, setTarget] = useState(fallback);

  useEffect(() => {
    queueMicrotask(() => {
      const intent = readReturnNavigationIntent();

      if (!intent) {
        return;
      }

      setTarget({
        ...getHymnReturnTarget(hymn, {
          from: intent.source,
          sourceHref: intent.sourceHref
        }),
        preferHistory: intent.targetHref.split("?")[0] === getHymnPath(hymn)
      });
    });
  }, [hymn]);

  return <ReaderReturnLink target={target} />;
}
