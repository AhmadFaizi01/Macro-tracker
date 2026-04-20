import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SettingsState {
  theme: "system" | "light" | "dark";
  setTheme: (t: "system" | "light" | "dark") => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: "system",
      setTheme: (theme) => set({ theme }),
    }),
    { name: "macrotrack-settings-ui" }
  )
);
