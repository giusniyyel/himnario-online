"use client";

import { NumberKeypad } from "@/components/keypad/NumberKeypad";
import { useOpenHymn } from "@/hooks/use-open-hymn";
import type { HymnListItem } from "@/lib/hymns/types";
import { getHymnPath } from "@/lib/hymns/urls";

export function HomeKeypad({ hymns }: { hymns: HymnListItem[] }) {
  const openHymn = useOpenHymn();

  return (
    <NumberKeypad
      hymns={hymns}
      onOpen={(hymn) => openHymn(getHymnPath(hymn), { type: "home", sourceHref: "/" })}
    />
  );
}
