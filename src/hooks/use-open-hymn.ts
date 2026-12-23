"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { isOffline } from "@/lib/offline-navigation";
import {
  writeReturnNavigationIntent,
  type ReturnNavigationSource
} from "@/services/local-storage/return-navigation";

export type HymnSource = { type: ReturnNavigationSource; sourceHref: string };

/** Opens a hymn, remembering where from. Offline it does a full load so the cached page is used. */
export function useOpenHymn() {
  const router = useRouter();

  return useCallback(
    (href: string, source?: HymnSource) => {
      if (source) {
        writeReturnNavigationIntent({ source: source.type, sourceHref: source.sourceHref, targetHref: href });
      }

      if (isOffline()) {
        window.location.assign(href);
      } else {
        router.push(href);
      }
    },
    [router]
  );
}
