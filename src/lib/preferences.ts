export type ThemeMode = "light" | "dark" | "auto";
export type FontSizeMode = "sm" | "md" | "lg";
export type AccentMode = "lavender" | "sky" | "sage";

export interface UserPreferences {
  displayName: string;
  theme: ThemeMode;
  fontSize: FontSizeMode;
  accent: AccentMode;
  cloudMotion: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
  wideSpacing: boolean;
  focusRings: boolean;
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  displayName: "",
  theme: "light",
  fontSize: "md",
  accent: "lavender",
  cloudMotion: true,
  highContrast: false,
  reducedMotion: false,
  wideSpacing: false,
  focusRings: false,
};

const PREFS_STORAGE_KEY = "tee_preferences_v1";

export function loadLocalPreferences(): UserPreferences {
  if (typeof window === "undefined") return DEFAULT_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      displayName: typeof parsed.displayName === "string" ? parsed.displayName.slice(0, 60) : "",
      theme: parsed.theme === "dark" || parsed.theme === "auto" ? parsed.theme : "light",
      fontSize: parsed.fontSize === "sm" || parsed.fontSize === "lg" ? parsed.fontSize : "md",
      accent: parsed.accent === "sky" || parsed.accent === "sage" ? parsed.accent : "lavender",
      cloudMotion: typeof parsed.cloudMotion === "boolean" ? parsed.cloudMotion : true,
      highContrast: typeof parsed.highContrast === "boolean" ? parsed.highContrast : false,
      reducedMotion: typeof parsed.reducedMotion === "boolean" ? parsed.reducedMotion : false,
      wideSpacing: typeof parsed.wideSpacing === "boolean" ? parsed.wideSpacing : false,
      focusRings: typeof parsed.focusRings === "boolean" ? parsed.focusRings : false,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function saveLocalPreferences(prefs: UserPreferences): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
}

export function resolveEffectiveTheme(mode: ThemeMode): "light" | "dark" {
  if (mode === "light" || mode === "dark") return mode;
  // Auto mode follows local time (dark from 19:00 to 06:00)
  const hour = new Date().getHours();
  return hour >= 19 || hour < 6 ? "dark" : "light";
}

export function applyPreferencesToDocument(prefs: UserPreferences): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dataset.theme = resolveEffectiveTheme(prefs.theme);
  root.dataset.accent = prefs.accent;
  root.dataset.fontSize = prefs.fontSize;
  root.dataset.cloudMotion = prefs.cloudMotion && !prefs.reducedMotion ? "on" : "off";
  root.dataset.highContrast = prefs.highContrast ? "on" : "off";
  root.dataset.reducedMotion = prefs.reducedMotion ? "on" : "off";
  root.dataset.wideSpacing = prefs.wideSpacing ? "on" : "off";
  root.dataset.focusRings = prefs.focusRings ? "on" : "off";
}
