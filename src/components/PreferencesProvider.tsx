"use client";

import { useEffect, type ReactNode } from "react";
import {
  applyPreferencesToDocument,
  loadLocalPreferences,
} from "@/lib/preferences";

export function PreferencesProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const sync = () => applyPreferencesToDocument(loadLocalPreferences());
    sync();
    window.addEventListener("tee-preferences-updated", sync);
    window.addEventListener("storage", sync);
    // Re-check every minute so "auto" (time-based) theme switches smoothly
    const interval = window.setInterval(sync, 60_000);
    return () => {
      window.removeEventListener("tee-preferences-updated", sync);
      window.removeEventListener("storage", sync);
      window.clearInterval(interval);
    };
  }, []);

  return <>{children}</>;
}
