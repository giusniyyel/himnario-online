import type { SearchLyricSnippet } from "@/lib/hymns/types";

export function LyricSearchSnippet({ snippet }: { snippet: SearchLyricSnippet }) {
  return (
    <span className="lyric-font block text-sm leading-6 text-[var(--on-surface-variant)]">
      {snippet.lines.map((line, lineIndex) => (
        <span key={lineIndex} className="block truncate">
          {lineIndex === 0 ? <span className="font-semibold">{snippet.sectionLabel}: </span> : null}
          {line.map((part, partIndex) =>
            part.highlighted ? (
              <mark
                key={partIndex}
                className="rounded-sm bg-[var(--secondary-fixed)] font-semibold text-[var(--on-secondary-fixed)]"
              >
                {part.text}
              </mark>
            ) : (
              <span key={partIndex}>{part.text}</span>
            )
          )}
        </span>
      ))}
    </span>
  );
}
