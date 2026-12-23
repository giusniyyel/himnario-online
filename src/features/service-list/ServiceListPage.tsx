"use client";

import { ArrowDown, ArrowUp, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { DownloadButton } from "@/components/export/DownloadButton";
import { HymnList } from "@/components/hymn/HymnList";
import { HymnRow } from "@/components/hymn/HymnRow";
import { OfflineAwareLink } from "@/components/navigation/OfflineAwareLink";
import { useFavorites, useServiceList } from "@/hooks/use-user-data";
import type { HymnListItem } from "@/lib/hymns/types";
import {
  clearServiceList,
  moveServiceHymn,
  toggleServiceHymn
} from "@/services/local-storage/user-preferences";

type Tab = "lista" | "favoritos";

export function ServiceListPage({ hymns }: { hymns: HymnListItem[] }) {
  const [tab, setTab] = useState<Tab>("lista");
  const [confirmClear, setConfirmClear] = useState(false);
  const listIds = useServiceList();
  const favoriteIds = useFavorites();
  const byId = new Map(hymns.map((hymn) => [hymn.id, hymn]));
  const resolve = (ids: string[]) => ids.map((id) => byId.get(id)).filter((hymn) => hymn !== undefined);
  const list = resolve(listIds);
  const favorites = resolve(favoriteIds);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("ver") === "favoritos") {
      queueMicrotask(() => setTab("favoritos"));
    }
  }, []);

  function show(next: Tab) {
    setTab(next);
    setConfirmClear(false);
    window.history.replaceState(window.history.state, "", next === "lista" ? "/culto" : "/culto?ver=favoritos");
  }

  return (
    <div className="mx-auto max-w-[640px] space-y-5">
      <h1 className="lyric-font text-3xl font-bold text-[var(--accent)]">Mi culto</h1>

      <div role="group" aria-label="Ver" className="grid grid-cols-2 gap-1 rounded-full bg-[var(--surface-low)] p-1">
        <TabButton active={tab === "lista"} onClick={() => show("lista")}>
          Lista del culto
        </TabButton>
        <TabButton active={tab === "favoritos"} onClick={() => show("favoritos")}>
          Favoritos
        </TabButton>
      </div>

      {tab === "lista" ? (
        list.length === 0 ? (
          <Empty>Arma la lista de cantos del culto con el botón “Mi culto” de cada himno.</Empty>
        ) : (
          <>
            <ol aria-label="Lista del culto" className="space-y-2">
              {list.map((hymn, position) => (
                <li
                  key={hymn.id}
                  className="overflow-hidden rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-lowest)]"
                >
                  <HymnRow hymn={hymn} source={{ type: "service", sourceHref: "/culto" }} />
                  <div className="flex justify-end gap-1 border-t border-[var(--outline-variant)] px-2">
                    <IconButton
                      label={`Subir ${hymn.displayTitle}`}
                      disabled={position === 0}
                      onClick={() => moveServiceHymn(hymn.id, -1)}
                    >
                      <ArrowUp aria-hidden="true" className="size-5" />
                    </IconButton>
                    <IconButton
                      label={`Bajar ${hymn.displayTitle}`}
                      disabled={position === list.length - 1}
                      onClick={() => moveServiceHymn(hymn.id, 1)}
                    >
                      <ArrowDown aria-hidden="true" className="size-5" />
                    </IconButton>
                    <IconButton label={`Quitar ${hymn.displayTitle}`} onClick={() => toggleServiceHymn(hymn.id)}>
                      <X aria-hidden="true" className="size-5" />
                    </IconButton>
                  </div>
                </li>
              ))}
            </ol>

            <DownloadButton ids={list.map((hymn) => hymn.id)} name="Lista del culto" label="Descargar para proyectar" />

            <button
              type="button"
              onClick={() => {
                if (confirmClear) {
                  clearServiceList();
                  setConfirmClear(false);
                } else {
                  setConfirmClear(true);
                }
              }}
              className="min-h-11 w-full text-sm font-bold text-[var(--on-surface-variant)] underline underline-offset-4"
            >
              {confirmClear ? "Toca otra vez para vaciar la lista" : "Vaciar lista"}
            </button>
          </>
        )
      ) : favorites.length === 0 ? (
        <Empty>Guarda himnos con el corazón para tenerlos a la mano aquí.</Empty>
      ) : (
        <HymnList label="Himnos favoritos">
          {favorites.map((hymn) => (
            <HymnRow key={hymn.id} hymn={hymn} source={{ type: "favorites", sourceHref: "/culto?ver=favoritos" }} />
          ))}
        </HymnList>
      )}
    </div>
  );
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className="min-h-11 rounded-full text-sm font-extrabold text-[var(--on-surface-variant)] aria-pressed:bg-[var(--accent)] aria-pressed:text-[var(--on-accent)]"
    >
      {children}
    </button>
  );
}

function IconButton({
  label,
  disabled,
  onClick,
  children
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-11 items-center justify-center rounded-full hover:bg-[var(--surface-low)] disabled:opacity-30"
    >
      {children}
    </button>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-3 rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-lowest)] p-5 text-sm text-[var(--on-surface-variant)]">
      <p>{children}</p>
      <OfflineAwareLink href="/buscar" className="inline-flex min-h-11 items-center font-bold text-[var(--accent)] underline underline-offset-4">
        Buscar himnos
      </OfflineAwareLink>
    </div>
  );
}
