import { ChevronRight } from "lucide-react";
import { Suspense } from "react";
import { OfflineAwareLink } from "@/components/navigation/OfflineAwareLink";
import { OfflineStatusNote } from "@/components/pwa/OfflineStatusNote";
import { HymnFinder } from "@/components/search/HymnFinder";
import type { HymnListItem } from "@/lib/hymns/types";
import { getCollectionPath } from "@/lib/hymns/urls";
import { HomeFinder } from "./HomeFinder";
import { SavedHymns } from "./SavedHymns";

export function HomePage({ hymns }: { hymns: HymnListItem[] }) {
  const count = (collection: HymnListItem["collection"]) =>
    hymns.filter((hymn) => hymn.collection === collection).length;
  const indexLinks = [
    { href: getCollectionPath("normal"), label: "Himnos Normales", detail: `${count("normal")} himnos` },
    { href: getCollectionPath("special"), label: "Himnos Especiales", detail: `${count("special")} himnos` },
    { href: "/indice", label: "Índice alfabético", detail: "Por título, de la A a la Z" }
  ];

  const whenEmpty = (
    <div className="space-y-6">
      <SavedHymns hymns={hymns} />

      <nav aria-label="Índice del himnario" className="space-y-2">
        {indexLinks.map((link) => (
          <OfflineAwareLink
            key={link.href}
            href={link.href}
            className="flex min-h-16 items-center gap-3 rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-lowest)] px-4 py-3 shadow-sm hover:bg-[var(--surface-low)]"
          >
            <span className="min-w-0 flex-1">
              <span className="lyric-font block text-lg font-semibold">{link.label}</span>
              <span className="block text-sm text-[var(--on-surface-variant)]">{link.detail}</span>
            </span>
            <ChevronRight aria-hidden="true" className="size-5 shrink-0" />
          </OfflineAwareLink>
        ))}
      </nav>

      <OfflineStatusNote />
    </div>
  );

  return (
    <div className="mx-auto max-w-[640px]">
      <h1 className="sr-only">Himnario Rayos de Esperanza</h1>
      {/* The fallback is what the static HTML contains, so search engines see the links. */}
      <Suspense fallback={<HymnFinder>{whenEmpty}</HymnFinder>}>
        <HomeFinder>{whenEmpty}</HomeFinder>
      </Suspense>
    </div>
  );
}
