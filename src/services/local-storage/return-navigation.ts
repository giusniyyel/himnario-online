"use client";

export type ReturnNavigationSource = "home" | "catalog" | "favorites" | "search" | "service";

const sources: ReturnNavigationSource[] = ["home", "catalog", "favorites", "search", "service"];

export type ReturnNavigationIntent = {
  source: ReturnNavigationSource;
  sourceHref: string;
  targetHref: string;
  createdAt: number;
};

const key = "himnario:v1:return-navigation";
const maxAgeMs = 10 * 60 * 1000;

export function writeReturnNavigationIntent(intent: Omit<ReturnNavigationIntent, "createdAt">) {
  writeJson({
    ...intent,
    createdAt: Date.now()
  });
}

export function readReturnNavigationIntent(): ReturnNavigationIntent | null {
  const intent = readIntent();

  if (!intent) {
    return null;
  }

  if (Date.now() - intent.createdAt > maxAgeMs) {
    clearReturnNavigationIntent();
    return null;
  }

  return intent;
}

export function canUseReturnHistory(currentHref: string, source: ReturnNavigationSource) {
  const intent = readReturnNavigationIntent();

  if (!intent || intent.source !== source) {
    return false;
  }

  return normalizeHref(intent.targetHref) === normalizeHref(currentHref);
}

export function clearReturnNavigationIntent() {
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // Session storage can be unavailable in private browsing.
  }
}

function normalizeHref(href: string) {
  return href.split("?")[0];
}

function readIntent(): ReturnNavigationIntent | null {
  try {
    const value = window.sessionStorage.getItem(key);

    if (!value) {
      return null;
    }

    const parsed = JSON.parse(value) as Partial<ReturnNavigationIntent>;

    if (
      sources.includes(parsed.source as ReturnNavigationSource) &&
      typeof parsed.sourceHref === "string" &&
      typeof parsed.targetHref === "string" &&
      typeof parsed.createdAt === "number"
    ) {
      return parsed as ReturnNavigationIntent;
    }
  } catch {
    return null;
  }

  return null;
}

function writeJson(value: ReturnNavigationIntent) {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Session storage can be unavailable in private browsing or quota pressure.
  }
}
