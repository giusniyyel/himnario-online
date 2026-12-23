export const STORAGE_KEYS = {
  favorites: "himnario:v1:favorites",
  recents: "himnario:v1:recents",
  settings: "himnario:v1:settings",
  serviceList: "himnario:v1:service-list"
} as const;

export const MIN_TEXT_SCALE = 0.85;
export const MAX_TEXT_SCALE = 1.75;
export const TEXT_SCALE_STEP = 0.1;

export const THEME_COLORS = { light: "#002045", dark: "#0b0f17" } as const;

/** Runs in <head> before first paint so the saved theme and text size never flash. */
export const PREPAINT_SCRIPT = `try{var s=JSON.parse(localStorage.getItem("${STORAGE_KEYS.settings}")||"{}"),r=document.documentElement;r.dataset.theme=s.theme==="dark"?"dark":"light";var n=Number(s.textScale);if(n)r.style.setProperty("--reader-scale",String(Math.min(${MAX_TEXT_SCALE},Math.max(${MIN_TEXT_SCALE},n))));r.style.setProperty("--reader-align",s.lyricAlign==="center"?"center":"left")}catch(e){}`;
