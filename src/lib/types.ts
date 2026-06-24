export type TestMode = "time" | "words" | "quote" | "code";
export type TestModifier = "punctuation" | "numbers" | "none";
export type ThemeName = "midnight" | "carbon" | "ocean" | "neon" | "forest" | "sunset";
export type CaretStyle = "line" | "block" | "underline";
export type FontFamily = "sans" | "mono" | "serif";

export interface TestConfig {
  mode: TestMode;
  modifier: TestModifier;
  duration: number; // seconds (for time)
  wordCount: number; // (for words)
}

export interface CharSnapshot {
  index: number;
  correct: boolean;
  char: string;
  expected: string;
  time: number;
}

export interface SecondSnapshot {
  second: number;
  wpm: number;
  rawWpm: number;
  errors: number;
}

export interface TestResult {
  id: string;
  date: number;
  mode: TestMode;
  modifier: TestModifier;
  duration: number;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  consistency: number;
  correctChars: number;
  incorrectChars: number;
  extraChars: number;
  missedChars: number;
  timeline: SecondSnapshot[];
  keyErrors: Record<string, number>;
  keyAttempts: Record<string, number>;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlockedAt?: number;
}
