export type OfflineStatus =
  | { state: "unsupported" }
  | { state: "saving"; done: number; total: number }
  | { state: "ready" }
  | { state: "incomplete" };

const initial: OfflineStatus = { state: "unsupported" };
const listeners = new Set<() => void>();
let status: OfflineStatus = initial;

export const getOfflineStatus = () => status;
export const getServerOfflineStatus = () => initial;

export function setOfflineStatus(next: OfflineStatus) {
  status = next;
  listeners.forEach((listener) => listener());
}

export function subscribeOfflineStatus(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Asks the service worker to store whatever is still missing. */
export async function syncOfflineCopy() {
  const registration = await navigator.serviceWorker.ready;
  registration.active?.postMessage({ type: "SYNC" });
}
