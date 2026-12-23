import { HymnList } from "@/components/hymn/HymnList";
import { HymnRow } from "@/components/hymn/HymnRow";
import { groupByInitial } from "@/lib/hymns/alphabetical";
import type { HymnListItem } from "@/lib/hymns/types";
import { IndexTabs } from "./IndexTabs";

export function AlphabeticalPage({ hymns }: { hymns: HymnListItem[] }) {
  const groups = groupByInitial(hymns);

  return (
    <div className="mx-auto max-w-[640px] space-y-5">
      <h1 className="lyric-font text-3xl font-bold text-[var(--accent)]">Índice alfabético</h1>
      <IndexTabs active="alphabetical" />

      <nav aria-label="Ir a la letra" className="flex flex-wrap gap-1">
        {groups.map(({ letter }) => (
          <a
            key={letter}
            href={`#letra-${letter === "#" ? "otros" : letter}`}
            className="flex size-11 items-center justify-center rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-lowest)] text-sm font-bold"
          >
            {letter}
          </a>
        ))}
      </nav>

      {groups.map(({ letter, items }) => (
        <section key={letter} id={`letra-${letter === "#" ? "otros" : letter}`} className="letter-anchor space-y-2">
          <h2 className="lyric-font text-2xl font-bold text-[var(--secondary)]">{letter}</h2>
          <HymnList label={`Letra ${letter}`}>
            {items.map((hymn) => (
              <HymnRow key={hymn.id} hymn={hymn} source={{ type: "catalog", sourceHref: "/indice" }} />
            ))}
          </HymnList>
        </section>
      ))}
    </div>
  );
}
