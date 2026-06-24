import type { SecondSnapshot } from "./types";

// Standard WPM: (correct chars / 5) / minutes
export function calcWpm(correctChars: number, seconds: number): number {
  if (seconds <= 0) return 0;
  return (correctChars / 5) / (seconds / 60);
}

export function calcRawWpm(totalChars: number, seconds: number): number {
  if (seconds <= 0) return 0;
  return (totalChars / 5) / (seconds / 60);
}

export function calcAccuracy(correct: number, total: number): number {
  if (total === 0) return 100;
  return Math.max(0, (correct / total) * 100);
}

// Monkeytype-style scoring: only chars in fully-correct completed words count toward WPM.
// Returns counts based on typed vs text.
// Note: \u0000 chars represent skipped chars from the space-skip mechanic —
// they count as incorrect for accuracy but are NOT extra chars.
export function scoreTyped(text: string, typed: string) {
  let correctChars = 0; // chars in fully-correct completed words (incl. trailing space)
  let incorrectChars = 0;
  let extraChars = 0;
  let rawCorrect = 0; // every correctly-typed char regardless of word completion

  // Per-char tally (for accuracy + raw WPM)
  for (let i = 0; i < typed.length; i++) {
    const exp = text[i];
    const got = typed[i];
    // \u0000 = skipped char placeholder (user pressed space mid-word)
    if (got === "\u0000") {
      // Counts as incorrect (the char was skipped), but not extra
      if (exp !== undefined) incorrectChars++;
    } else if (exp === undefined) {
      extraChars++;
    } else if (got === exp) {
      rawCorrect++;
    } else {
      incorrectChars++;
    }
  }

  // Walk word-by-word through TEXT to count correct completed words for WPM.
  // A word is "completed" when the user has moved past it — i.e. there is a
  // space character in `typed` at or after the word's end position.
  // We track position in `typed` in parallel with position in `text`.
  let ti = 0; // index into text
  let di = 0; // index into typed

  while (ti < text.length && di < typed.length) {
    // Find the end of the current word in text
    let wordEnd = text.indexOf(" ", ti);
    if (wordEnd === -1) wordEnd = text.length;

    // Find the corresponding position in typed for after this word.
    // The typed string mirrors the text word-by-word (possibly with \u0000 nulls
    // for skipped chars, but word boundaries line up with the spaces the user typed).
    const typedWordEnd = wordEnd; // same index — typed mirrors text char-for-char

    // A word is completed if there's a real space in typed right at wordEnd,
    // OR it's the last word and typed extends to at least text.length
    const isLastWord = wordEnd === text.length;
    const hasSpaceAfter = !isLastWord && typedWordEnd < typed.length && typed[typedWordEnd] === " ";
    const lastWordComplete = isLastWord && typed.length >= text.length;

    const completed = hasSpaceAfter || lastWordComplete;

    if (!completed) {
      // This word is still in progress — stop counting
      break;
    }

    // Check if every char in this word matches exactly (no nulls, no wrong chars)
    let ok = true;
    for (let j = ti; j < wordEnd; j++) {
      if (typed[j] !== text[j]) {
        ok = false;
        break;
      }
    }

    if (ok) {
      correctChars += wordEnd - ti; // the word's chars
      if (hasSpaceAfter) correctChars += 1; // the trailing space
    }

    // Advance past the space separator
    ti = wordEnd + 1;
    di = typedWordEnd + 1;
  }

  return { correctChars, incorrectChars, extraChars, rawCorrect };
}

// Consistency: based on coefficient of variation of per-second WPM
export function calcConsistency(timeline: SecondSnapshot[]): number {
  const wpms = timeline.map((t) => t.wpm).filter((w) => w > 0);
  if (wpms.length === 0) return 0;
  // Single data point — perfect consistency
  if (wpms.length === 1) return 100;
  const mean = wpms.reduce((a, b) => a + b, 0) / wpms.length;
  if (mean === 0) return 0;
  const variance = wpms.reduce((s, w) => s + (w - mean) ** 2, 0) / wpms.length;
  const std = Math.sqrt(variance);
  const cv = std / mean;
  return Math.max(0, Math.min(100, 100 * Math.exp(-cv)));
}

export function fmt(n: number, digits = 0): string {
  if (!isFinite(n)) return "0";
  return n.toFixed(digits);
}
