export type Store<T> = {
  get: () => T;
  getServer: () => T;
  set: (value: T) => void;
  subscribe: (listener: () => void) => () => void;
};

/** A localStorage value usable with `useSyncExternalStore`. Falls back to memory if storage fails. */
export function createStore<T>(key: string, parse: (raw: unknown) => T): Store<T> {
  const fallback = parse(undefined);
  const listeners = new Set<() => void>();
  let cachedRaw: string | null = null;
  let cached = fallback;
  let memoryOnly = false;

  function get() {
    if (typeof window === "undefined" || memoryOnly) {
      return cached;
    }

    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      return cached;
    }

    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cached = parse(safeJson(raw));
    }

    return cached;
  }

  function set(value: T) {
    cached = value;
    cachedRaw = JSON.stringify(value);

    try {
      window.localStorage.setItem(key, cachedRaw);
      memoryOnly = false;
    } catch {
      memoryOnly = true;
    }

    listeners.forEach((listener) => listener());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    window.addEventListener("storage", listener);

    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", listener);
    };
  }

  return { get, getServer: () => fallback, set, subscribe };
}

function safeJson(raw: string | null): unknown {
  try {
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}
