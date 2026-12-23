import { BookOpenText, ChevronRight, ListMusic, Presentation, Star } from "lucide-react";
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
  const collectionCards = [
    {
      href: getCollectionPath("normal"),
      label: "Himnos Normales",
      count: count("normal"),
      Icon: BookOpenText,
      colors: "bg-[var(--primary-fixed)] text-[var(--on-primary-fixed)]"
    },
    {
      href: getCollectionPath("special"),
      label: "Himnos Especiales",
      count: count("special"),
      Icon: Star,
      colors: "bg-[var(--secondary-fixed)] text-[var(--on-secondary-fixed)]"
    }
  ];
  const shortcuts = [
    { href: "/culto", label: "Mi culto", Icon: ListMusic },
    { href: "/exportar", label: "Proyectar", Icon: Presentation }
  ];
  const panel =
    "border border-[var(--outline-variant)] bg-[var(--surface-lowest)] shadow-sm hover:bg-[var(--surface-low)]";

  const cover = (
    <>
      <h1 className="lyric-font text-balance text-3xl font-bold leading-tight md:text-4xl">
        Himnario Rayos de Esperanza
      </h1>
      <p className="mt-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--secondary-fixed-dim)]">
        Iglesia de Dios en México
      </p>
    </>
  );

  const whenEmpty = (
    <div className="space-y-6 pt-2">
      <nav aria-label="Índice del himnario" className="grid grid-cols-2 gap-3">
        {collectionCards.map(({ href, label, count, Icon, colors }) => (
          <OfflineAwareLink
            key={href}
            href={href}
            className={`flex min-h-36 flex-col justify-between gap-4 rounded-2xl border border-[var(--outline-variant)] p-4 shadow-sm hover:brightness-95 ${colors}`}
          >
            <Icon aria-hidden="true" className="size-7" />
            <span>
              <span className="lyric-font block text-xl font-bold leading-6">{label}</span>
              <span className="mt-1 block text-sm">{count} himnos</span>
            </span>
          </OfflineAwareLink>
        ))}
        <OfflineAwareLink
          href="/indice"
          className={`col-span-2 flex min-h-16 items-center gap-3 rounded-2xl px-4 py-3 ${panel}`}
        >
          <span className="min-w-0 flex-1">
            <span className="lyric-font block text-lg font-semibold">Índice alfabético</span>
            <span className="block text-sm text-[var(--on-surface-variant)]">Por título, de la A a la Z</span>
          </span>
          <ChevronRight aria-hidden="true" className="size-5 shrink-0" />
        </OfflineAwareLink>
      </nav>

      <SavedHymns hymns={hymns} />

      <nav aria-label="Accesos rápidos" className="grid grid-cols-2 gap-3">
        {shortcuts.map(({ href, label, Icon }) => (
          <OfflineAwareLink
            key={href}
            href={href}
            className={`flex min-h-14 items-center justify-center gap-2 rounded-2xl text-sm font-bold ${panel}`}
          >
            <Icon aria-hidden="true" className="size-5" />
            {label}
          </OfflineAwareLink>
        ))}
      </nav>

      <OfflineStatusNote />
    </div>
  );

  return (
    <div className="mx-auto max-w-[640px]">
      {/* The fallback is what the static HTML contains, so search engines see the title and links. */}
      <Suspense fallback={<HymnFinder cover={cover}>{whenEmpty}</HymnFinder>}>
        <HomeFinder cover={cover}>{whenEmpty}</HomeFinder>
      </Suspense>
    </div>
  );
}
