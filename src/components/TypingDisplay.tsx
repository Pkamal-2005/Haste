import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useSettings } from "@/stores/settings";
import { cn } from "@/lib/utils";

interface Props {
  text: string;
  typed: string;
  active: boolean;
}

interface CaretMetrics {
  x: number;
  y: number;
  w: number;
  h: number;
  opacity: number;
  radius: string;
}

const LERP = 0.28;
const SETTLE = 0.35;

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function near(a: number, b: number) {
  return Math.abs(a - b) < SETTLE;
}

function metricsEqual(a: CaretMetrics, b: CaretMetrics) {
  return near(a.x, b.x) && near(a.y, b.y) && near(a.w, b.w) && near(a.h, b.h);
}

function buildCaretMetrics(
  inner: HTMLElement,
  idx: number,
  caretStyle: "line" | "block" | "underline",
): { metrics: CaretMetrics; scrollY: number } | null {
  // Find the element at the caret position
  let target = inner.querySelector<HTMLElement>(`[data-i="${idx}"]`);
  const atEnd = !target;
  if (atEnd) {
    // Past the last char — position after the last rendered span
    const lastIdx = Math.max(0, idx - 1);
    target = inner.querySelector<HTMLElement>(`[data-i="${lastIdx}"]`);
  }

  if (!target) {
    return {
      metrics: { x: 0, y: 0, w: 2, h: 24, opacity: 1, radius: "2px" },
      scrollY: 0,
    };
  }

  const top = target.offsetTop;
  const h = target.offsetHeight || 36;
  const w = target.offsetWidth || Math.round(h * 0.55);
  const left = atEnd
    ? target.offsetLeft + target.offsetWidth
    : target.offsetLeft;

  let metrics: CaretMetrics;
  if (caretStyle === "block") {
    const bx = atEnd ? left - w : left;
    metrics = { x: bx, y: top, w, h, opacity: 0.25, radius: "3px" };
  } else if (caretStyle === "underline") {
    const ux = atEnd ? left - w : left;
    metrics = { x: ux, y: top + h - 3, w, h: 3, opacity: 1, radius: "2px" };
  } else {
    // line caret
    metrics = { x: left, y: top, w: 2, h, opacity: 1, radius: "2px" };
  }

  const line = Math.round(top / h);
  return { metrics, scrollY: Math.max(0, (line - 1) * h) };
}

function applyCaret(el: HTMLDivElement, m: CaretMetrics) {
  el.style.transform = `translate3d(${Math.round(m.x)}px, ${Math.round(m.y)}px, 0)`;
  el.style.width = `${m.w}px`;
  el.style.height = `${m.h}px`;
  el.style.borderRadius = m.radius;
  el.style.opacity = `${m.opacity}`;
}

export function TypingDisplay({ text, typed, active }: Props) {
  const fontFamily = useSettings((s) => s.fontFamily);
  const fontSize = useSettings((s) => s.fontSize);
  const caretStyle = useSettings((s) => s.caretStyle);
  const caretColor = useSettings((s) => s.caretColor);
  const letterSpacing = useSettings((s) => s.letterSpacing);
  const lineHeight = useSettings((s) => s.lineHeight);
  const smoothCaret = useSettings((s) => s.smoothCaret);

  const innerRef = useRef<HTMLDivElement>(null);
  const caretRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<CaretMetrics>({ x: 0, y: 0, w: 2, h: 0, opacity: 1, radius: "2px" });
  const currentRef = useRef<CaretMetrics>({ ...targetRef.current });
  const scrollTargetRef = useRef(0);
  const scrollCurrentRef = useRef(0);
  const smoothRef = useRef(smoothCaret);
  const rafRef = useRef<number | null>(null);
  const animatingRef = useRef(false);
  const startLoopRef = useRef<() => void>(() => {});

  const fontClass =
    fontFamily === "mono" ? "font-mono" : fontFamily === "serif" ? "font-serif" : "font-sans";

  // Find the current word boundaries based on text (not typed) position
  const currentWordBounds = useMemo(() => {
    const idx = typed.length;
    let start = idx;
    // Walk back in text to find start of current word
    while (start > 0 && text[start - 1] !== " ") start--;
    let end = start;
    // Walk forward in text to find end of current word
    while (end < text.length && text[end] !== " ") end++;
    return { start, end };
  }, [typed, text]);

  const chars = useMemo(() => {
    const arr: { ch: string; state: "untyped" | "correct" | "incorrect" | "extra" | "current" }[] = [];
    const maxLen = Math.max(text.length, typed.length);
    for (let i = 0; i < maxLen; i++) {
      const expected = text[i];
      const got = typed[i];
      const inCurrentWord = i >= currentWordBounds.start && i < currentWordBounds.end;

      if (expected === undefined) {
        // Extra chars typed beyond text length (skip null placeholders)
        if (got && got !== "\u0000") {
          arr.push({ ch: got, state: "extra" });
        }
      } else if (got === undefined) {
        arr.push({ ch: expected, state: inCurrentWord ? "current" : "untyped" });
      } else if (got === "\u0000") {
        // Skipped char — show as incorrect
        arr.push({ ch: expected === " " ? "_" : expected, state: "incorrect" });
      } else if (got === expected) {
        arr.push({ ch: expected, state: "correct" });
      } else {
        arr.push({ ch: expected === " " ? "_" : expected, state: "incorrect" });
      }
    }
    return arr;
  }, [text, typed, currentWordBounds]);

  useLayoutEffect(() => {
    smoothRef.current = smoothCaret;
  }, [smoothCaret]);

  useLayoutEffect(() => {
    const inner = innerRef.current;
    const caret = caretRef.current;
    if (!inner || !caret) return;

    const result = buildCaretMetrics(inner, typed.length, caretStyle);
    if (!result) return;

    targetRef.current = result.metrics;
    scrollTargetRef.current = result.scrollY;

    if (!smoothRef.current) {
      currentRef.current = { ...result.metrics };
      scrollCurrentRef.current = result.scrollY;
      applyCaret(caret, currentRef.current);
      inner.style.transform = `translate3d(0, -${result.scrollY}px, 0)`;
      animatingRef.current = false;
    } else {
      animatingRef.current = true;
      startLoopRef.current();
    }
  }, [typed, text, fontSize, lineHeight, letterSpacing, fontFamily, caretStyle]);

  useEffect(() => {
    const tick = () => {
      const caret = caretRef.current;
      const inner = innerRef.current;
      if (caret && inner && smoothRef.current) {
        const target = targetRef.current;
        const cur = currentRef.current;
        cur.x = lerp(cur.x, target.x, LERP);
        cur.y = lerp(cur.y, target.y, LERP);
        cur.w = lerp(cur.w, target.w, LERP);
        cur.h = lerp(cur.h, target.h, LERP);
        cur.opacity = lerp(cur.opacity, target.opacity, LERP);
        cur.radius = target.radius;
        scrollCurrentRef.current = lerp(scrollCurrentRef.current, scrollTargetRef.current, LERP);
        applyCaret(caret, cur);
        inner.style.transform = `translate3d(0, -${scrollCurrentRef.current}px, 0)`;
        animatingRef.current =
          !metricsEqual(cur, target) || !near(scrollCurrentRef.current, scrollTargetRef.current);
      }

      if (smoothRef.current && animatingRef.current) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    startLoopRef.current = () => {
      if (rafRef.current === null) rafRef.current = requestAnimationFrame(tick);
    };

    if (smoothCaret) startLoopRef.current();

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [smoothCaret]);

  const lineH = (lineHeight / 10) * fontSize;

  return (
    <div
      className={cn("relative overflow-hidden select-none", fontClass)}
      style={{
        fontSize: `${fontSize}px`,
        letterSpacing: `${letterSpacing / 100}em`,
        lineHeight: `${lineHeight / 10}`,
        height: `${lineH * 3}px`,
      }}
    >
      <div
        ref={innerRef}
        className="relative"
        style={{
          transform: "translate3d(0, 0, 0)",
          contain: "layout style paint",
          willChange: "transform",
        }}
      >
        <div className="whitespace-pre-wrap break-words">
          {chars.map((c, i) => (
            <span
              key={i}
              data-i={i}
              className={cn(
                "typing-char",
                c.state === "correct" && "correct",
                c.state === "incorrect" && "incorrect",
                c.state === "extra" && "extra",
                c.state === "current" && "current-word",
              )}
            >
              {c.ch === " " ? "\u00A0" : c.ch}
            </span>
          ))}
        </div>
        <div
          ref={caretRef}
          className={cn("caret", active && "caret-active", !active && "blink")}
          style={{
            background: caretColor || undefined,
          }}
        />
      </div>
    </div>
  );
}
