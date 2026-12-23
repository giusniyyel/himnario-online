import type { ReactNode } from "react";

/** A page of the index: rows separated by rules. */
export function HymnList({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="divide-y divide-[var(--outline-variant)] overflow-hidden rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-lowest)] shadow-sm"
    >
      {children}
    </div>
  );
}
