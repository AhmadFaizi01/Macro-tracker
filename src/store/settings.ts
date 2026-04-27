import { create } from "zustand";
import { persist } from "zustand/middleware";

export type AppTheme = "obsidian" | "champagne" | "glass" | "midnight";

interface SettingsState {
  theme: AppTheme;
  setTheme: (t: AppTheme) => void;
  onboardingDone: boolean;
  setOnboardingDone: (v: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: "obsidian",
      setTheme: (theme) => set({ theme }),
      onboardingDone: false,
      setOnboardingDone: (onboardingDone) => set({ onboardingDone }),
    }),
    { name: "macrotrack-settings-ui" }
  )
);
