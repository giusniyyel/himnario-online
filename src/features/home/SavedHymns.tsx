"use client";

import { HymnList } from "@/components/hymn/HymnList";
import { HymnRow } from "@/components/hymn/HymnRow";
import { useFavorites, useRecents } from "@/hooks/use-user-data";
import type { HymnListItem } from "@/lib/hymns/types";

export function SavedHymns({ hymns }: { hymns: HymnListItem[] }) {
  const recentIds = useRecents();
  const favoriteIds = useFavorites();

  return (
    <>
      <Saved title="Recientes" ids={recentIds.slice(0, 4)} hymns={hymns} />
      <Saved title="Favoritos" ids={favoriteIds.slice(0, 4)} hymns={hymns} />
    </>
  );
}

function Saved({ title, ids, hymns }: { title: string; ids: string[]; hymns: HymnListItem[] }) {
  const items = ids
    .map((id) => hymns.find((hymn) => hymn.id === id))
    .filter((hymn): hymn is HymnListItem => Boolean(hymn));

  if (items.length === 0) {
    return null;
  }

  return (
    <section className="space-y-2">
      <h2 className="text-xs font-extrabold uppercase tracking-[0.18em] text-[var(--on-surface-variant)]">{title}</h2>
      <HymnList label={title}>
        {items.map((hymn) => (
          <HymnRow key={hymn.id} hymn={hymn} source={{ type: "home", sourceHref: "/" }} />
        ))}
      </HymnList>
    </section>
  );
}
