"use client";

import { useEffect, useState } from "react";
import { setOfflineStatus, syncOfflineCopy } from "@/services/offline/offline-status";

export function PwaRegister() {
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") {
      return;
    }

    let registration: ServiceWorkerRegistration | undefined;

    function onMessage(event: MessageEvent) {
      if (event.data?.type !== "STATUS") {
        return;
      }

      const { done, total, failed } = event.data;

      if (total > 0 && done < total) {
        setOfflineStatus({ state: "saving", done, total });
      } else if (failed > 0) {
        setOfflineStatus({ state: "incomplete" });
      } else {
        setOfflineStatus({ state: "ready" });
        // Ask the browser not to evict the hymnal when storage runs low.
        void navigator.storage?.persist?.();
      }
    }

    function watch(worker: ServiceWorker | null) {
      worker?.addEventListener("statechange", () => {
        // With a controller already in place, "installed" means an update is waiting.
        if (worker.state === "installed" && navigator.serviceWorker.controller) {
          setWaiting(worker);
        } else if (worker.state === "activating" || worker.state === "redundant") {
          setWaiting((current) => (current === worker ? null : current));
        }
      });
    }

    function checkForUpdate() {
      if (document.visibilityState === "visible") {
        registration?.update().catch(() => {});
      }
    }

    async function register() {
      try {
        registration = await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });

        if (registration.waiting && navigator.serviceWorker.controller) {
          setWaiting(registration.waiting);
        }

        watch(registration.installing);
        registration.addEventListener("updatefound", () => watch(registration?.installing ?? null));
        await syncOfflineCopy();
      } catch {
        // The app still works online without a service worker.
      }
    }

    navigator.serviceWorker.addEventListener("message", onMessage);
    document.addEventListener("visibilitychange", checkForUpdate);
    window.addEventListener("online", syncOfflineCopy);
    void register();

    return () => {
      navigator.serviceWorker.removeEventListener("message", onMessage);
      document.removeEventListener("visibilitychange", checkForUpdate);
      window.removeEventListener("online", syncOfflineCopy);
    };
  }, []);

  function update() {
    navigator.serviceWorker.addEventListener("controllerchange", () => window.location.reload(), { once: true });
    waiting?.postMessage({ type: "SKIP_WAITING" });
  }

  if (!waiting) {
    return null;
  }

  return (
    <div
      role="status"
      className="fixed inset-x-3 bottom-24 z-50 mx-auto flex max-w-[480px] items-center gap-2 rounded-2xl bg-[var(--primary)] p-3 pl-4 text-sm text-[var(--on-primary)] shadow-lg lg:bottom-4"
    >
      <span className="flex-1">Hay una versión nueva.</span>
      <button type="button" onClick={() => setWaiting(null)} className="min-h-11 px-3 font-bold">
        Después
      </button>
      <button
        type="button"
        onClick={update}
        className="min-h-11 rounded-xl bg-[var(--secondary-container)] px-4 font-extrabold text-[var(--on-gold)]"
      >
        Actualizar
      </button>
    </div>
  );
}
