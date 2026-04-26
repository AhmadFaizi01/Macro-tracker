import { create } from "zustand";
import { persist } from "zustand/middleware";

export type AppTheme = "obsidian" | "champagne" | "monochrome" | "midnight";

interface SettingsState {
  theme: AppTheme;
  setTheme: (t: AppTheme) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: "obsidian",
      setTheme: (theme) => set({ theme }),
    }),
    { name: "macrotrack-settings-ui" }
  )
);
