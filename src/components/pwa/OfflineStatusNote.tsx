"use client";

import { CircleCheck, CloudDownload } from "lucide-react";
import { useSyncExternalStore } from "react";
import {
  getOfflineStatus,
  getServerOfflineStatus,
  subscribeOfflineStatus,
  syncOfflineCopy
} from "@/services/offline/offline-status";

/** Tells the reader whether it is safe to walk into a building without internet. */
export function OfflineStatusNote() {
  const status = useSyncExternalStore(subscribeOfflineStatus, getOfflineStatus, getServerOfflineStatus);

  if (status.state === "unsupported") {
    return null;
  }

  return (
    <p role="status" className="flex min-h-11 items-center gap-2 text-sm text-[var(--on-surface-variant)]">
      {status.state === "ready" ? (
        <>
          <CircleCheck aria-hidden="true" className="size-5 text-[var(--secondary)]" />
          Listo para usar sin internet
        </>
      ) : (
        <>
          <CloudDownload aria-hidden="true" className="size-5" />
          {status.state === "saving" ? (
            `Guardando el himnario… ${Math.floor((status.done / status.total) * 100)}%`
          ) : (
            <button type="button" onClick={() => syncOfflineCopy()} className="min-h-11 font-bold underline">
              No se guardó todo. Reintentar
            </button>
          )}
        </>
      )}
    </p>
  );
}
