"use client";

import { AlignCenter, AlignLeft, Minus, Moon, Plus, Repeat, Sun } from "lucide-react";
import type { ReactNode } from "react";
import { useReadingSettings } from "@/hooks/use-user-data";
import { MAX_TEXT_SCALE, MIN_TEXT_SCALE, TEXT_SCALE_STEP } from "@/lib/preferences";
import { writeReadingSettings } from "@/services/local-storage/user-preferences";

export function ReadingSettingsControls() {
  const { textScale, theme, lyricAlign, repeatChorus } = useReadingSettings();
  const step = (direction: -1 | 1) =>
    writeReadingSettings({ textScale: Number((textScale + direction * TEXT_SCALE_STEP).toFixed(2)) });

  return (
    <div className="space-y-5">
      <Group title="Tamaño de letra" aside={`${Math.round(textScale * 100)}%`}>
        <Choice label="Disminuir texto" disabled={textScale <= MIN_TEXT_SCALE} onClick={() => step(-1)}>
          <Minus aria-hidden="true" className="size-4" /> Más chica
        </Choice>
        <Choice label="Aumentar texto" disabled={textScale >= MAX_TEXT_SCALE} onClick={() => step(1)}>
          <Plus aria-hidden="true" className="size-4" /> Más grande
        </Choice>
      </Group>
      <button
        type="button"
        onClick={() => writeReadingSettings({ textScale: 1 })}
        className="min-h-11 text-sm font-bold text-[var(--accent)] underline underline-offset-4"
      >
        Restablecer tamaño de texto
      </button>

      <Group title="Alineación">
        <Choice pressed={lyricAlign === "left"} onClick={() => writeReadingSettings({ lyricAlign: "left" })}>
          <AlignLeft aria-hidden="true" className="size-4" /> Izquierda
        </Choice>
        <Choice pressed={lyricAlign === "center"} onClick={() => writeReadingSettings({ lyricAlign: "center" })}>
          <AlignCenter aria-hidden="true" className="size-4" /> Centro
        </Choice>
      </Group>

      <Group title="Tema">
        <Choice pressed={theme === "light"} onClick={() => writeReadingSettings({ theme: "light" })}>
          <Sun aria-hidden="true" className="size-4" /> Claro
        </Choice>
        <Choice pressed={theme === "dark"} onClick={() => writeReadingSettings({ theme: "dark" })}>
          <Moon aria-hidden="true" className="size-4" /> Oscuro
        </Choice>
      </Group>

      <Group title="Coro">
        <Choice pressed={!repeatChorus} onClick={() => writeReadingSettings({ repeatChorus: false })}>
          Como en el libro
        </Choice>
        <Choice pressed={repeatChorus} onClick={() => writeReadingSettings({ repeatChorus: true })}>
          <Repeat aria-hidden="true" className="size-4" /> Como se canta
        </Choice>
      </Group>
    </div>
  );
}

function Group({ title, aside, children }: { title: string; aside?: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 flex w-full justify-between text-xs font-extrabold uppercase tracking-[0.16em] text-[var(--on-surface-variant)]">
        <span>{title}</span>
        {aside ? <span>{aside}</span> : null}
      </legend>
      <div className="grid grid-cols-2 gap-3">{children}</div>
    </fieldset>
  );
}

function Choice({
  label,
  pressed,
  disabled,
  onClick,
  children
}: {
  label?: string;
  pressed?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-low)] px-2 text-sm font-bold text-[var(--on-surface)] disabled:opacity-40 aria-pressed:border-[var(--accent)] aria-pressed:bg-[var(--accent)] aria-pressed:text-[var(--on-accent)]"
    >
      {children}
    </button>
  );
}
