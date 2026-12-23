"use client";

import { MAX_TEXT_SCALE, MIN_TEXT_SCALE, STORAGE_KEYS } from "@/lib/preferences";
import { createStore } from "./store";

export type ThemePreference = "light" | "dark";
export type LyricAlignPreference = "left" | "center";

export type ReadingSettings = {
  textScale: number;
  theme: ThemePreference;
  lyricAlign: LyricAlignPreference;
  repeatChorus: boolean;
};

const maxRecentHymns = 8;

export const favoritesStore = createStore(STORAGE_KEYS.favorites, parseIds);
export const recentsStore = createStore(STORAGE_KEYS.recents, parseIds);
export const serviceListStore = createStore(STORAGE_KEYS.serviceList, parseIds);
export const settingsStore = createStore(STORAGE_KEYS.settings, parseSettings);

export function readUserSettings() {
  return {
    favoriteIds: favoritesStore.get(),
    recentIds: recentsStore.get(),
    ...settingsStore.get()
  };
}

export function addRecent(id: string) {
  recentsStore.set([id, ...recentsStore.get().filter((other) => other !== id)].slice(0, maxRecentHymns));
}

export function toggleFavorite(id: string) {
  const current = favoritesStore.get();
  const next = current.includes(id) ? current.filter((other) => other !== id) : [id, ...current];
  favoritesStore.set(next);
  return next;
}

export function toggleServiceHymn(id: string) {
  const current = serviceListStore.get();
  serviceListStore.set(current.includes(id) ? current.filter((other) => other !== id) : [...current, id]);
}

export function moveServiceHymn(id: string, offset: -1 | 1) {
  const next = [...serviceListStore.get()];
  const from = next.indexOf(id);
  const to = from + offset;

  if (from < 0 || to < 0 || to >= next.length) {
    return;
  }

  [next[from], next[to]] = [next[to], next[from]];
  serviceListStore.set(next);
}

export function clearServiceList() {
  serviceListStore.set([]);
}

export function writeReadingSettings(settings: Partial<ReadingSettings>) {
  settingsStore.set(parseSettings({ ...settingsStore.get(), ...settings }));
}

function parseIds(raw: unknown): string[] {
  return Array.isArray(raw) ? Array.from(new Set(raw.filter((value): value is string => typeof value === "string"))) : [];
}

function parseSettings(raw: unknown): ReadingSettings {
  const settings = (raw && typeof raw === "object" ? raw : {}) as Partial<ReadingSettings>;

  return {
    textScale: Math.min(MAX_TEXT_SCALE, Math.max(MIN_TEXT_SCALE, Number(settings.textScale) || 1)),
    theme: settings.theme === "dark" ? "dark" : "light",
    lyricAlign: settings.lyricAlign === "center" ? "center" : "left",
    repeatChorus: settings.repeatChorus === true
  };
}
