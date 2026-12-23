"use client";

import { useSyncExternalStore } from "react";
import type { Store } from "@/services/local-storage/store";
import {
  favoritesStore,
  recentsStore,
  serviceListStore,
  settingsStore
} from "@/services/local-storage/user-preferences";

function useStore<T>(store: Store<T>) {
  return useSyncExternalStore(store.subscribe, store.get, store.getServer);
}

export const useFavorites = () => useStore(favoritesStore);
export const useRecents = () => useStore(recentsStore);
export const useServiceList = () => useStore(serviceListStore);
export const useReadingSettings = () => useStore(settingsStore);
