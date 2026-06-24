import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { generateWords, getCode, getQuote } from "@/data/words";
import { calcAccuracy, calcConsistency, calcRawWpm, calcWpm, scoreTyped } from "@/lib/calc";
import { sounds } from "@/lib/sounds";
import type { SecondSnapshot, TestConfig, TestResult } from "@/lib/types";
import { useSettings } from "@/stores/settings";

export type Status = "idle" | "running" | "finished";

function buildText(cfg: TestConfig): string {
  if (cfg.mode === "quote") return getQuote();
  if (cfg.mode === "code") return getCode();
  const punct = cfg.modifier === "punctuation";
  const nums = cfg.modifier === "numbers";
  const count = cfg.mode === "time" ? 240 : cfg.wordCount;
  return generateWords(count, { punctuation: punct, numbers: nums });
}

export function useTypingTest(cfg: TestConfig) {
  const soundEnabled = useSettings((s) => s.soundEnabled);
  const [text, setText] = useState(() => buildText(cfg));
  const [typed, setTyped] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [timeline, setTimeline] = useState<SecondSnapshot[]>([]);
  const [result, setResult] = useState<TestResult | null>(null);

  const startedAt = useRef<number | null>(null);
  const tickRef = useRef<number | null>(null);
  const lastSecond = useRef(0);
  const keyErrors = useRef<Record<string, number>>({});
  const keyAttempts = useRef<Record<string, number>>({});
  const timelineRef = useRef<SecondSnapshot[]>([]);
  const textRef = useRef(text);
  const typedRef = useRef(typed);
  // Guard against double-finish (time expiry + word completion race)
  const finishedRef = useRef(false);
  const statusRef = useRef<Status>("idle");

  useEffect(() => { textRef.current = text; }, [text]);
  useEffect(() => { typedRef.current = typed; }, [typed]);
  useEffect(() => { timelineRef.current = timeline; }, [timeline]);
  useEffect(() => { statusRef.current = status; }, [status]);

  const reset = useCallback((newCfg?: TestConfig) => {
    if (tickRef.current) cancelAnimationFrame(tickRef.current);
    tickRef.current = null;
    startedAt.current = null;
    lastSecond.current = 0;
    finishedRef.current = false;
    keyErrors.current = {};
    keyAttempts.current = {};
    timelineRef.current = [];
    const resolvedCfg = newCfg ?? cfg;
    const newText = buildText(resolvedCfg);
    textRef.current = newText;
    typedRef.current = "";
    statusRef.current = "idle";
    setText(newText);
    setTyped("");
    setStatus("idle");
    setElapsed(0);
    setTimeline([]);
    setResult(null);
  }, [cfg]);

  useEffect(() => {
    reset(cfg);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cfg.mode, cfg.modifier, cfg.wordCount, cfg.duration]);

  const finish = useCallback(() => {
    // Prevent double-finish race condition
    if (finishedRef.current) return;
    finishedRef.current = true;

    if (tickRef.current) cancelAnimationFrame(tickRef.current);
    tickRef.current = null;
    const started = startedAt.current ?? Date.now();
    const dur = Math.max(0.001, (Date.now() - started) / 1000);
    const t = typedRef.current;
    const x = textRef.current;
    const { correctChars, incorrectChars, extraChars, rawCorrect } = scoreTyped(x, t);
    const total = rawCorrect + incorrectChars + extraChars;

    const wpm = calcWpm(correctChars, dur);
    const rawWpm = calcRawWpm(total, dur);
    const snap = timelineRef.current;
    const finalTimeline: SecondSnapshot[] = [
      ...snap,
      { second: Math.ceil(dur), wpm, rawWpm, errors: incorrectChars },
    ];

    const res: TestResult = {
      id: crypto.randomUUID(),
      date: Date.now(),
      mode: cfg.mode,
      modifier: cfg.modifier,
      duration: dur,
      wpm,
      rawWpm,
      accuracy: calcAccuracy(rawCorrect, total),
      consistency: calcConsistency(finalTimeline),
      correctChars,
      incorrectChars,
      extraChars,
      missedChars: 0,
      timeline: finalTimeline,
      keyErrors: { ...keyErrors.current },
      keyAttempts: { ...keyAttempts.current },
    };
    setResult(res);
    setStatus("finished");
    if (soundEnabled) sounds.done();
  }, [cfg.mode, cfg.modifier, soundEnabled]);

  useEffect(() => {
    if (status !== "running") return;
    const loop = () => {
      if (!startedAt.current) return;
      const e = (Date.now() - startedAt.current) / 1000;
      setElapsed(e);

      const sec = Math.floor(e);
      if (sec > lastSecond.current && sec > 0) {
        lastSecond.current = sec;
        const { correctChars, incorrectChars, extraChars, rawCorrect } = scoreTyped(textRef.current, typedRef.current);
        const total = rawCorrect + incorrectChars + extraChars;
        setTimeline((prev) => {
          const next = [
            ...prev,
            {
              second: sec,
              wpm: calcWpm(correctChars, e),
              rawWpm: calcRawWpm(total, e),
              errors: incorrectChars,
            },
          ];
          timelineRef.current = next;
          return next;
        });
      }

      if (cfg.mode === "time" && e >= cfg.duration) {
        finish();
        return;
      }
      tickRef.current = requestAnimationFrame(loop);
    };
    tickRef.current = requestAnimationFrame(loop);
    return () => {
      if (tickRef.current) cancelAnimationFrame(tickRef.current);
    };
  }, [status, cfg.mode, cfg.duration, finish]);

  const handleKey = useCallback(
    (key: string) => {
      // Use ref to check status synchronously (avoids stale closure)
      if (statusRef.current === "finished") return;
      if (statusRef.current === "idle") {
        startedAt.current = Date.now();
        statusRef.current = "running";
        setStatus("running");
      }

      if (key === "Backspace") {
        setTyped((t) => {
          const next = t.length === 0 ? t : t.slice(0, -1);
          typedRef.current = next;
          return next;
        });
        return;
      }

      if (key.length !== 1) return;

      setTyped((t) => {
        const i = t.length;
        const x = textRef.current;
        const expected = x[i];

        // Monkeytype-style space: skip to next word
        if (key === " " && expected !== undefined && expected !== " ") {
          const nextSpace = x.indexOf(" ", i);
          if (nextSpace === -1) return t;
          let added = "";
          for (let j = i; j < nextSpace; j++) {
            keyAttempts.current[x[j]] = (keyAttempts.current[x[j]] ?? 0) + 1;
            keyErrors.current[x[j]] = (keyErrors.current[x[j]] ?? 0) + 1;
            added += "\u0000";
          }
          keyAttempts.current[" "] = (keyAttempts.current[" "] ?? 0) + 1;
          added += " ";
          if (soundEnabled) sounds.key();
          const next = t + added;
          typedRef.current = next;
          if (cfg.mode !== "time" && next.length >= x.length) {
            queueMicrotask(() => finish());
          }
          return next;
        }

        const next = t + key;
        typedRef.current = next;
        const tracked = expected ?? "_extra";
        keyAttempts.current[tracked] = (keyAttempts.current[tracked] ?? 0) + 1;
        if (expected === undefined) {
          if (soundEnabled) sounds.error();
        } else if (key === expected) {
          if (soundEnabled) sounds.key();
        } else {
          keyErrors.current[expected] = (keyErrors.current[expected] ?? 0) + 1;
          if (soundEnabled) sounds.error();
        }

        if (cfg.mode !== "time" && next.length >= x.length) {
          queueMicrotask(() => finish());
        }
        return next;
      });
    },
    [cfg.mode, finish, soundEnabled],
  );

  const liveMetrics = useMemo(() => {
    const { correctChars, incorrectChars, extraChars, rawCorrect } = scoreTyped(text, typed);
    const total = rawCorrect + incorrectChars + extraChars;
    const e = Math.max(0.001, elapsed);
    return {
      wpm: status === "idle" ? 0 : calcWpm(correctChars, e),
      rawWpm: status === "idle" ? 0 : calcRawWpm(total, e),
      accuracy: total === 0 ? 100 : calcAccuracy(rawCorrect, total),
      elapsed: e,
    };
  }, [elapsed, status, typed, text]);

  return { text, typed, status, elapsed, timeline, result, liveMetrics, handleKey, reset, finish };
}
