"use client";

import { useEffect } from "react";

/** Keeps the screen on while the component is mounted, where the browser supports it. */
export function useWakeLock() {
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    let disposed = false;

    async function acquire() {
      if (document.visibilityState !== "visible" || !("wakeLock" in navigator)) {
        return;
      }

      try {
        const next = await navigator.wakeLock.request("screen");
        if (disposed) {
          void next.release();
          return;
        }
        lock = next;
      } catch {
        // Denied on low battery; reading still works.
      }
    }

    void acquire();
    document.addEventListener("visibilitychange", acquire);

    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", acquire);
      void lock?.release();
    };
  }, []);
}
