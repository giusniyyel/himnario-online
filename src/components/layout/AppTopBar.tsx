"use client";

import { Settings } from "lucide-react";
import { usePathname } from "next/navigation";
import { OfflineAwareLink } from "@/components/navigation/OfflineAwareLink";
import { navigationItems } from "./navigation-items";

export function AppTopBar() {
  const pathname = usePathname();
  // The home cover already carries the title, and continues the bar's color without a seam.
  const isHome = pathname === "/";

  return (
    <header className={`top-app-bar fixed inset-x-0 top-0 z-50 bg-[var(--primary)] text-[var(--on-primary)] ${isHome ? "" : "shadow-sm"}`}>
      <div className="mx-auto flex h-14 w-full max-w-[960px] items-center gap-3 px-4">
        <OfflineAwareLink
          href="/"
          className={`flex min-h-11 min-w-0 flex-1 flex-col justify-center ${isHome ? "invisible" : ""}`}
        >
          <span className="lyric-font truncate text-lg font-bold leading-6">Himnario Rayos de Esperanza</span>
          <span className="truncate text-[0.65rem] font-bold uppercase tracking-[0.2em] text-[var(--secondary-fixed-dim)]">
            Iglesia de Dios en México
          </span>
        </OfflineAwareLink>

        <nav aria-label="Secciones" className="hidden items-center gap-1 lg:flex">
          {navigationItems.map((item) => (
            <OfflineAwareLink
              key={item.href}
              href={item.href}
              aria-current={item.matches(pathname) ? "page" : undefined}
              className="flex min-h-11 items-center rounded-full px-4 text-sm font-bold hover:bg-white/10 aria-[current=page]:bg-white/15"
            >
              {item.label}
            </OfflineAwareLink>
          ))}
        </nav>

        <OfflineAwareLink
          href="/configuracion"
          aria-label="Configuración"
          className="flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-white/10"
        >
          <Settings aria-hidden="true" className="size-5" />
        </OfflineAwareLink>
      </div>
    </header>
  );
}
