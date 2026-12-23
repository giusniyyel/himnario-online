"use client";

import { useEffect, useState } from "react";
import type { Hymn } from "@/lib/hymns/types";
import { getLoadedHymns, loadHymns } from "@/services/hymn-data/load-hymns";

export function useHymns(enabled = true) {
  const [hymns, setHymns] = useState<Hymn[] | null>(getLoadedHymns);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let active = true;
    loadHymns().then(
      (data) => {
        if (active) {
          setHymns(data);
          setFailed(false);
        }
      },
      () => active && setFailed(true)
    );

    return () => {
      active = false;
    };
  }, [enabled, attempt]);

  return { hymns, failed, retry: () => setAttempt((value) => value + 1) };
}
