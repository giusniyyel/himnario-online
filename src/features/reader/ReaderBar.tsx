"use client";

import { ChevronLeft, ChevronRight, Hash } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";
import { NumberKeypad } from "@/components/keypad/NumberKeypad";
import { Sheet } from "@/components/ui/Sheet";
import { useHymns } from "@/hooks/use-hymns";
import { toHymnListItems } from "@/lib/hymns/list-item";
import type { HymnCollection, HymnListItem } from "@/lib/hymns/types";
import { getHymnPath } from "@/lib/hymns/urls";
import { isOffline } from "@/lib/offline-navigation";

const SWIPE_DISTANCE = 70;

/** Turning pages: previous, jump to a number, next. Also swipe and arrow keys. */
export function ReaderBar({
  collection,
  previous,
  next
}: {
  collection: HymnCollection;
  previous: HymnListItem | null;
  next: HymnListItem | null;
}) {
  const router = useRouter();
  const [jumpOpen, setJumpOpen] = useState(false);
  const { hymns, failed, retry } = useHymns(jumpOpen);
  const previousHref = previous ? getHymnPath(previous) : null;
  const nextHref = next ? getHymnPath(next) : null;

  // Replaces history so "back" leaves the reader instead of stepping through every page turned.
  function turnTo(href: string) {
    if (isOffline()) {
      window.location.replace(href);
    } else {
      router.replace(href);
    }
  }

  useEffect(() => {
    let start: { x: number; y: number } | null = null;

    function go(href: string | null) {
      if (!href || jumpOpen || document.querySelector("dialog[open]")) {
        return;
      }
      if (isOffline()) {
        window.location.replace(href);
      } else {
        router.replace(href);
      }
    }

    function onTouchStart(event: TouchEvent) {
      const touch = event.touches[0];
      // The screen edges belong to the system "back" gesture.
      const fromEdge = touch.clientX < 24 || touch.clientX > window.innerWidth - 24;
      start = event.touches.length === 1 && !fromEdge ? { x: touch.clientX, y: touch.clientY } : null;
    }

    function onTouchEnd(event: TouchEvent) {
      if (!start) {
        return;
      }

      const dx = event.changedTouches[0].clientX - start.x;
      const dy = event.changedTouches[0].clientY - start.y;
      start = null;

      if (Math.abs(dx) > SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy) * 2) {
        go(dx < 0 ? nextHref : previousHref);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }
      if (event.key === "ArrowLeft") {
        go(previousHref);
      } else if (event.key === "ArrowRight") {
        go(nextHref);
      }
    }

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [jumpOpen, nextHref, previousHref, router]);

  return (
    <>
      <nav
        aria-label="Cambiar de himno"
        className="bottom-nav-bar fixed inset-x-0 bottom-0 z-40 border-t border-[var(--outline-variant)] bg-[var(--surface-lowest)]"
      >
        <div className="mx-auto grid max-w-[640px] grid-cols-3 gap-2">
          <PageTurn hymn={previous} label="Anterior" onTurn={turnTo} />
          <button
            type="button"
            onClick={() => setJumpOpen(true)}
            className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-[var(--secondary-container)] text-sm font-extrabold text-[var(--on-gold)]"
          >
            <Hash aria-hidden="true" className="size-5" />
            Ir a
          </button>
          <PageTurn hymn={next} label="Siguiente" forward onTurn={turnTo} />
        </div>
      </nav>

      <Sheet open={jumpOpen} onClose={() => setJumpOpen(false)} title="Ir al himno">
        {hymns ? (
          <NumberKeypad
            hymns={toHymnListItems(hymns)}
            initialCollection={collection}
            onOpen={(hymn) => {
              setJumpOpen(false);
              turnTo(getHymnPath(hymn));
            }}
          />
        ) : failed ? (
          <button type="button" onClick={retry} className="min-h-12 w-full rounded-xl bg-[var(--surface-low)] font-bold">
            No se pudo cargar. Reintentar
          </button>
        ) : (
          <p role="status">Cargando…</p>
        )}
      </Sheet>
    </>
  );
}

function PageTurn({
  hymn,
  label,
  forward = false,
  onTurn
}: {
  hymn: HymnListItem | null;
  label: string;
  forward?: boolean;
  onTurn: (href: string) => void;
}) {
  if (!hymn) {
    return <span />;
  }

  const href = getHymnPath(hymn);
  const Icon = forward ? ChevronRight : ChevronLeft;

  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    onTurn(href);
  }

  return (
    <a
      href={href}
      onClick={onClick}
      aria-label={`${label}: ${hymn.number}${hymn.suffix} ${hymn.displayTitle}`}
      className={`flex min-h-14 items-center justify-center gap-1 rounded-2xl border border-[var(--outline-variant)] text-sm font-bold ${
        forward ? "flex-row-reverse" : ""
      }`}
    >
      <Icon aria-hidden="true" className="size-5" />
      <span className="lyric-font text-lg tabular-nums">
        {hymn.number}
        {hymn.suffix}
      </span>
    </a>
  );
}
