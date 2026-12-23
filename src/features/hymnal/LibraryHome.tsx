import { BookOpenText, Star } from "lucide-react";
import { OfflineAwareLink } from "@/components/navigation/OfflineAwareLink";
import { collections } from "@/lib/hymns/data";
import type { HymnListItem } from "@/lib/hymns/types";
import { getCollectionPath } from "@/lib/hymns/urls";
import { HymnLink } from "./HymnLink";
import { RecentHymns } from "./RecentHymns";
import { SearchField } from "./SearchField";

const homeSampleSize = 4;

export function LibraryHome({ hymns }: { hymns: HymnListItem[] }) {
  const normalSample = hymns.filter((hymn) => hymn.collection === "normal").slice(0, homeSampleSize);
  const specialSample = hymns.filter((hymn) => hymn.collection === "special").slice(0, homeSampleSize);

  return (
    <div className="space-y-8">
      <header className="space-y-2 pt-1">
        <h1 className="text-3xl font-extrabold leading-tight tracking-normal text-[var(--accent)] md:text-4xl">
          Himnario Rayos de Esperanza
        </h1>
        <p className="text-sm text-[var(--on-surface-variant)]">
          Explora, busca y lee los himnos normales y especiales.
        </p>
      </header>

      <SearchField />

      <section className="grid gap-4 sm:grid-cols-2" aria-label="Colecciones">
        <OfflineAwareLink
          href={getCollectionPath("normal")}
          className="relative min-h-36 overflow-hidden rounded-2xl border border-[var(--surface-variant)] bg-[var(--primary-fixed)] p-6 text-left shadow-sm transition hover:brightness-[0.98] active:scale-[0.99]"
        >
          <span className="absolute right-6 top-6 flex size-14 items-center justify-center rounded-full bg-[var(--primary-fixed-dim)]/45 text-[var(--on-primary-fixed-variant)]">
            <BookOpenText aria-hidden="true" className="size-7" />
          </span>
          <span className="mt-14 block text-3xl font-extrabold leading-tight text-[var(--on-primary-fixed)]">
            {collections.normal.label}
          </span>
          <span className="mt-2 block text-base text-[var(--on-primary-fixed-variant)]">{collections.normal.description}</span>
        </OfflineAwareLink>

        <OfflineAwareLink
          href={getCollectionPath("special")}
          className="relative min-h-36 overflow-hidden rounded-2xl border border-[var(--secondary-fixed-dim)]/40 bg-[var(--secondary-fixed)] p-6 text-left shadow-sm transition hover:brightness-[0.98] active:scale-[0.99]"
        >
          <span className="absolute right-6 top-6 flex size-14 items-center justify-center rounded-full bg-[var(--secondary-fixed-dim)]/35 text-[var(--on-secondary-fixed-variant)]">
            <Star aria-hidden="true" className="size-7 fill-current" />
          </span>
          <span className="mt-14 block text-3xl font-extrabold leading-tight text-[var(--on-secondary-fixed)]">
            {collections.special.label}
          </span>
          <span className="mt-2 block text-base text-[var(--on-secondary-fixed-variant)]">{collections.special.description}</span>
        </OfflineAwareLink>
      </section>

      <RecentHymns hymns={hymns} />
      <FeaturedHymns
        title={collections.normal.label}
        hymns={normalSample}
        href={getCollectionPath("normal")}
        sourceHref={getCollectionPath("normal")}
      />
      <FeaturedHymns
        title={collections.special.label}
        hymns={specialSample}
        href={getCollectionPath("special")}
        sourceHref={getCollectionPath("special")}
      />
    </div>
  );
}

function FeaturedHymns({
  title,
  hymns,
  href,
  sourceHref
}: {
  title: string;
  hymns: HymnListItem[];
  href: string;
  sourceHref: string;
}) {
  if (hymns.length === 0) {
    return null;
  }

  return (
    <section className="space-y-4" aria-label={title}>
      <div className="flex items-end justify-between gap-3">
        <h2 className="pl-1 text-xs font-extrabold uppercase tracking-[0.18em] text-[var(--on-surface-variant)]">{title}</h2>
        <OfflineAwareLink href={href} className="text-xs font-bold text-[var(--accent)] underline underline-offset-4">
          Ver todos
        </OfflineAwareLink>
      </div>
      <div className="space-y-3">
        {hymns.map((hymn) => (
          <HymnLink key={hymn.id} hymn={hymn} source={{ type: "catalog", sourceHref }} />
        ))}
      </div>
    </section>
  );
}
