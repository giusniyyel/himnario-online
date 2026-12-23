"use client";

import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { HymnFinder } from "@/components/search/HymnFinder";
import { Sheet } from "@/components/ui/Sheet";
import type { HymnCollection, HymnListItem } from "@/lib/hymns/types";
import { getHymnPath } from "@/lib/hymns/urls";
import { isOffline } from "@/lib/offline-navigation";

const SWIPE_DISTANCE = 70;

/** Turning pages: previous, search for another hymn, next. Also swipe and arrow keys. */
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
  const [searchOpen, setSearchOpen] = useState(false);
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

  // iPhones only raise the keyboard for a focus made during the tap itself, so open the panel
  // synchronously and focus its box right away.
  function openSearch() {
    flushSync(() => setSearchOpen(true));
    document.querySelector<HTMLInputElement>('dialog[open] input[type="search"]')?.focus();
  }

  useEffect(() => {
    let start: { x: number; y: number } | null = null;

    function go(href: string | null) {
      if (!href || searchOpen || document.querySelector("dialog[open]")) {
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
  }, [searchOpen, nextHref, previousHref, router]);

  return (
    <>
      <nav
        aria-label="Cambiar de himno"
        className="reader-bar bottom-nav-bar fixed inset-x-0 bottom-0 mb-0 z-40 border-t border-[var(--outline-variant)] bg-[var(--surface-lowest)]"
      >
        <div className="mx-auto grid max-w-[640px] grid-cols-3 gap-2">
          <PageTurn hymn={previous} label="Anterior" onTurn={turnTo} />
          <button
            type="button"
            onClick={openSearch}
            className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-[var(--secondary-container)] text-sm font-extrabold text-[var(--on-gold)]"
          >
            <Search aria-hidden="true" className="size-5" />
            Buscar
          </button>
          <PageTurn hymn={next} label="Siguiente" forward onTurn={turnTo} />
        </div>
      </nav>

      <Sheet open={searchOpen} onClose={() => setSearchOpen(false)} title="Buscar himno" placement="top">
        <HymnFinder
          focusOnMount="always"
          preferred={collection}
          onSelect={(href) => {
            setSearchOpen(false);
            turnTo(href);
          }}
        />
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
