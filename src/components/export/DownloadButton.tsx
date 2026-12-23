"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { DownloadSheet } from "./DownloadSheet";

export function DownloadButton({ ids, name, label }: { ids: string[] | null; name: string; label: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 text-sm font-extrabold text-[var(--on-accent)]"
      >
        <Download aria-hidden="true" className="size-5" />
        {label}
      </button>
      <DownloadSheet open={open} onClose={() => setOpen(false)} ids={ids} name={name} />
    </>
  );
}
