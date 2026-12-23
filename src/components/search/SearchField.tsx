"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { isOffline } from "@/lib/offline-navigation";

export function SearchField({ placeholder }: { placeholder: string }) {
  const router = useRouter();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Offline, the native GET form reaches the cached search page.
    if (isOffline()) {
      return;
    }

    event.preventDefault();
    const query = String(new FormData(event.currentTarget).get("q") ?? "").trim();
    router.push(query ? `/buscar?${new URLSearchParams({ q: query }).toString()}` : "/buscar");
  }

  return (
    <form role="search" action="/buscar" onSubmit={handleSubmit} className="relative">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-1/2 size-6 -translate-y-1/2 text-[var(--highlight)]"
      />
      <input
        type="search"
        name="q"
        autoComplete="off"
        aria-label="Buscar himnos"
        placeholder={placeholder}
        className="search-input h-14 w-full rounded-full bg-[var(--surface-lowest)] pl-12 pr-4 text-base shadow-sm ring-1 ring-[var(--outline-variant)]"
      />
    </form>
  );
}
