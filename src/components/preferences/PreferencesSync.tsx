"use client";

import { useEffect } from "react";
import { THEME_COLORS } from "@/lib/preferences";
import { settingsStore } from "@/services/local-storage/user-preferences";

export function PreferencesSync() {
  useEffect(() => {
    function apply() {
      const { theme, textScale, lyricAlign } = settingsStore.get();
      const root = document.documentElement;
      root.dataset.theme = theme;
      root.style.setProperty("--reader-scale", String(textScale));
      root.style.setProperty("--reader-align", lyricAlign);
      document
        .querySelectorAll('meta[name="theme-color"]')
        .forEach((meta) => meta.setAttribute("content", THEME_COLORS[theme]));
    }

    apply();
    return settingsStore.subscribe(apply);
  }, []);

  return null;
}
