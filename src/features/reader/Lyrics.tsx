"use client";

import { useReadingSettings } from "@/hooks/use-user-data";
import { getSungSections } from "@/lib/hymns/presentation";
import type { Hymn } from "@/lib/hymns/types";

export function Lyrics({ hymn }: { hymn: Pick<Hymn, "presentation" | "sections"> }) {
  const { repeatChorus } = useReadingSettings();
  const sections = repeatChorus ? getSungSections(hymn) : hymn.sections;

  return (
    <div className="space-y-7">
      {sections.map((section, index) => (
        <section
          key={`${section.tag}-${index}`}
          className={section.kind === "chorus" ? "border-l-4 border-[var(--secondary-container)] pl-4" : undefined}
        >
          <h2
            className={`mb-2 text-xs font-extrabold uppercase tracking-[0.18em] [text-align:var(--reader-align)] ${
              section.kind === "chorus" ? "text-[var(--secondary)]" : "text-[var(--on-surface-variant)]"
            }`}
          >
            {section.label}
          </h2>
          <p className={`reader-text lyric-font whitespace-pre-line ${section.kind === "chorus" ? "italic" : ""}`}>
            {section.lines.join("\n")}
          </p>
        </section>
      ))}
    </div>
  );
}
