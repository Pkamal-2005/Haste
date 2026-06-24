import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CaretStyle, FontFamily, ThemeName } from "@/lib/types";

interface SettingsState {
  theme: ThemeName;
  fontFamily: FontFamily;
  fontSize: number; // px
  caretStyle: CaretStyle;
  caretColor: string; // hex or empty for theme default
  letterSpacing: number; // em * 100
  lineHeight: number; // unitless * 10
  soundEnabled: boolean;
  smoothCaret: boolean;
  setTheme: (t: ThemeName) => void;
  set: <K extends keyof SettingsState>(k: K, v: SettingsState[K]) => void;
  reset: () => void;
}

const defaults = {
  theme: "midnight" as ThemeName,
  fontFamily: "mono" as FontFamily,
  fontSize: 30,
  caretStyle: "line" as CaretStyle,
  caretColor: "",
  letterSpacing: 0,
  lineHeight: 16,
  soundEnabled: false,
  smoothCaret: true,
};

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaults,
      setTheme: (theme) => set({ theme }),
      set: (k, v) => set({ [k]: v } as never),
      reset: () => set(defaults),
    }),
    { name: "tw-settings" },
  ),
);
