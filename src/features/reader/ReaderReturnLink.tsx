"use client";

import { OfflineAwareLink } from "@/components/navigation/OfflineAwareLink";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { navigateOfflineAware } from "@/lib/offline-navigation";
import {
  canUseReturnHistory,
  clearReturnNavigationIntent,
  type ReturnNavigationSource
} from "@/services/local-storage/return-navigation";

export type HymnReturnTarget = {
  href: string;
  label: string;
  source: ReturnNavigationSource | "collection";
  preferHistory: boolean;
};

export function ReaderReturnLink({ target }: { target: HymnReturnTarget }) {
  const router = useRouter();

  return (
    <OfflineAwareLink
      href={target.href}
      aria-label={`Volver a ${target.label}`}
      onClick={(event) => {
        if (navigateOfflineAware(event, target.href)) {
          return;
        }

        if (
          !target.preferHistory ||
          target.source === "collection" ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return;
        }

        const currentHref = window.location.pathname;

        if (!canUseReturnHistory(currentHref, target.source)) {
          return;
        }

        event.preventDefault();
        clearReturnNavigationIntent();
        router.back();
      }}
      className="inline-flex min-h-11 min-w-0 items-center gap-2 rounded-full bg-[var(--surface-high)] px-4 text-sm font-bold text-[var(--accent)]"
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      <span className="truncate">{target.label}</span>
    </OfflineAwareLink>
  );
}
