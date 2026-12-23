"use client";

import { usePathname } from "next/navigation";
import { OfflineAwareLink } from "@/components/navigation/OfflineAwareLink";
import { navigationItems } from "./navigation-items";

export function BottomNavigation() {
  const pathname = usePathname();

  // The reader has its own bar (previous, jump, next) in this spot.
  if (pathname.startsWith("/himno/")) {
    return null;
  }

  return (
    <nav
      aria-label="Navegación principal"
      className="bottom-nav-bar fixed inset-x-0 bottom-0 z-40 border-t border-[var(--outline-variant)] bg-[var(--surface-lowest)] lg:hidden"
    >
      <div className="mx-auto grid max-w-[680px] grid-cols-3 gap-1">
        {navigationItems.map(({ href, label, icon: Icon, matches }) => (
          <OfflineAwareLink
            key={href}
            href={href}
            aria-current={matches(pathname) ? "page" : undefined}
            className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl text-xs text-[var(--on-surface-variant)] aria-[current=page]:bg-[var(--primary-fixed)] aria-[current=page]:font-extrabold aria-[current=page]:text-[var(--on-primary-fixed)]"
          >
            <Icon aria-hidden="true" className="size-[22px]" />
            <span>{label}</span>
          </OfflineAwareLink>
        ))}
      </div>
    </nav>
  );
}
