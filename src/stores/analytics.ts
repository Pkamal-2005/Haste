import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Achievement, TestResult } from "@/lib/types";

const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  { id: "first-test", title: "First Steps", description: "Complete your first typing test" },
  { id: "wpm-60", title: "Cruising", description: "Reach 60 WPM" },
  { id: "wpm-100", title: "Century", description: "Reach 100 WPM" },
  { id: "wpm-140", title: "Lightning", description: "Reach 140 WPM" },
  { id: "accuracy-95", title: "Sharp Shooter", description: "Achieve 95% accuracy" },
  { id: "accuracy-100", title: "Flawless", description: "Achieve 100% accuracy" },
  { id: "consistency-85", title: "Consistency King", description: "Reach 85+ consistency" },
  { id: "tests-10", title: "Getting Warmed Up", description: "Complete 10 tests" },
  { id: "tests-50", title: "Dedicated", description: "Complete 50 tests" },
  { id: "streak-3", title: "On Fire", description: "3 day streak" },
  { id: "streak-7", title: "Unstoppable", description: "7 day streak" },
];

interface AnalyticsState {
  results: TestResult[];
  achievements: Achievement[];
  lastTestDate?: string; // YYYY-MM-DD
  streak: number;
  bestWpm: number;
  addResult: (r: TestResult) => { newAchievements: Achievement[]; isPb: boolean };
  clear: () => void;
}

function today() {
  return new Date().toISOString().slice(0, 10);
}
function yesterday() {
  const d = new Date(); d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

export const useAnalytics = create<AnalyticsState>()(
  persist(
    (set, get) => ({
      results: [],
      achievements: DEFAULT_ACHIEVEMENTS,
      streak: 0,
      bestWpm: 0,
      addResult: (r) => {
        const state = get();
        const results = [r, ...state.results].slice(0, 50);
        const t = today();
        let streak = state.streak;
        if (state.lastTestDate !== t) {
          streak = state.lastTestDate === yesterday() ? streak + 1 : 1;
        }
        if (streak === 0) streak = 1;
        const isPb = r.wpm > state.bestWpm;
        const bestWpm = Math.max(state.bestWpm, r.wpm);

        // achievement unlocks
        const ach = state.achievements.map((a) => ({ ...a }));
        const unlock = (id: string) => {
          const a = ach.find((x) => x.id === id);
          if (a && !a.unlockedAt) a.unlockedAt = Date.now();
        };
        unlock("first-test");
        if (r.wpm >= 60) unlock("wpm-60");
        if (r.wpm >= 100) unlock("wpm-100");
        if (r.wpm >= 140) unlock("wpm-140");
        if (r.accuracy >= 95) unlock("accuracy-95");
        if (r.accuracy >= 100) unlock("accuracy-100");
        if (r.consistency >= 85) unlock("consistency-85");
        if (results.length >= 10) unlock("tests-10");
        if (results.length >= 50) unlock("tests-50");
        if (streak >= 3) unlock("streak-3");
        if (streak >= 7) unlock("streak-7");

        const prevUnlockedIds = new Set(
          state.achievements.filter((a) => a.unlockedAt).map((a) => a.id),
        );
        const newAchievements = ach.filter((a) => a.unlockedAt && !prevUnlockedIds.has(a.id));

        set({ results, achievements: ach, lastTestDate: t, streak, bestWpm });
        return { newAchievements, isPb };
      },
      clear: () => set({ results: [], streak: 0, bestWpm: 0, lastTestDate: undefined, achievements: DEFAULT_ACHIEVEMENTS }),
    }),
    { name: "tw-analytics" },
  ),
);
