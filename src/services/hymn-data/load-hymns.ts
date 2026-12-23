import type { Hymn } from "@/lib/hymns/types";

let pending: Promise<Hymn[]> | null = null;

/** The full hymnal, fetched once and only when a feature needs it (search, jump, export). */
export function loadHymns() {
  pending ??= fetch("/hymns.json")
    .then((response) => {
      if (!response.ok) {
        throw new Error(`hymns.json: ${response.status}`);
      }
      return response.json() as Promise<{ hymns: Hymn[] }>;
    })
    .then((data) => data.hymns)
    .catch((error: unknown) => {
      pending = null;
      throw error;
    });

  return pending;
}
