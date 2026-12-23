"use client";

import { Delete } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { findByNumber, getMaxNumber } from "@/lib/hymns/number-lookup";
import type { HymnCollection, HymnListItem } from "@/lib/hymns/types";

const collectionTabs: Array<{ id: HymnCollection; label: string }> = [
  { id: "normal", label: "Normales" },
  { id: "special", label: "Especiales" }
];

/** Type a number, see the title, open it: the digital version of flipping to a page. */
export function NumberKeypad({
  hymns,
  initialCollection = "normal",
  onOpen
}: {
  hymns: HymnListItem[];
  initialCollection?: HymnCollection;
  onOpen: (hymn: HymnListItem) => void;
}) {
  const [collection, setCollection] = useState(initialCollection);
  const [entry, setEntry] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const matches = findByNumber(hymns, collection, entry);
  const max = getMaxNumber(hymns, collection);

  function press(digit: string) {
    setEntry((current) => {
      const next = `${current}${digit}`.replace(/^0+/, "");
      // Typing past the last hymn starts a new number instead of dead-ending.
      return max && Number(next) > max ? digit.replace(/^0+/, "") : next;
    });
  }

  // Digits can be typed from anywhere on the page, except into a text field or behind a dialog.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target instanceof Element ? event.target : null;
      const dialog = document.querySelector("dialog[open]");

      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        target?.closest("input, textarea, select") ||
        (dialog && !dialog.contains(root.current))
      ) {
        return;
      }

      if (/^\d$/.test(event.key)) {
        press(event.key);
      } else if (event.key === "Backspace") {
        setEntry((current) => current.slice(0, -1));
      } else if (event.key === "Enter" && !target?.closest("a, button") && matches[0]) {
        onOpen(matches[0]);
      } else {
        return;
      }

      event.preventDefault();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <div ref={root} className="space-y-3">
      <div role="group" aria-label="Colección" className="grid grid-cols-2 gap-1 rounded-full bg-[var(--surface-low)] p-1">
        {collectionTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={collection === tab.id}
            onClick={() => {
              setCollection(tab.id);
              setEntry("");
            }}
            className="min-h-11 rounded-full text-sm font-extrabold text-[var(--on-surface-variant)] aria-pressed:bg-[var(--accent)] aria-pressed:text-[var(--on-accent)]"
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div
        role="group"
        aria-label="Número de himno"
        className="flex min-h-28 flex-col items-center justify-center rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-lowest)] px-3 text-center"
      >
        <output className="lyric-font text-5xl font-bold tabular-nums text-[var(--accent)]">
          {entry || <span className="text-[var(--outline)] opacity-50">Nº</span>}
        </output>
        <p aria-live="polite" className="max-w-full truncate text-sm text-[var(--on-surface-variant)]">
          {!entry ? `Escribe un número del 1 al ${max}` : (matches[0]?.displayTitle ?? "No hay himno con ese número")}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
          <Key key={digit} onClick={() => press(digit)}>
            {digit}
          </Key>
        ))}
        <Key label="Borrar" onClick={() => setEntry((current) => current.slice(0, -1))}>
          <Delete aria-hidden="true" className="mx-auto size-6" />
        </Key>
        <Key onClick={() => press("0")}>0</Key>
        <button
          type="button"
          disabled={!matches[0]}
          onClick={() => matches[0] && onOpen(matches[0])}
          className="min-h-14 rounded-2xl bg-[var(--secondary-container)] text-base font-extrabold text-[var(--on-gold)] disabled:opacity-40"
        >
          Abrir
        </button>
      </div>

      {matches.length > 1 ? (
        <ul className="space-y-2" aria-label="Himnos con este número">
          {matches.map((hymn) => (
            <li key={hymn.id}>
              <button
                type="button"
                onClick={() => onOpen(hymn)}
                className="min-h-12 w-full rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-lowest)] px-4 text-left text-sm font-bold"
              >
                {hymn.number}
                {hymn.suffix} · {hymn.displayTitle}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function Key({ label, onClick, children }: { label?: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="lyric-font min-h-14 rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-lowest)] text-2xl font-semibold shadow-sm active:scale-95 active:bg-[var(--surface-low)]"
    >
      {children}
    </button>
  );
}
