import { motion } from "framer-motion";
import { Crown, Repeat, Share2, Sparkles } from "lucide-react";
import { useEffect } from "react";
import confetti from "canvas-confetti";
import type { TestResult } from "@/lib/types";
import { PerformanceGraph } from "./PerformanceGraph";
import { Heatmap } from "./Heatmap";
import { Button } from "@/components/ui/button";
import { fmt } from "@/lib/calc";

interface Props {
  result: TestResult;
  isPb: boolean;
  onRestart: () => void;
  onNext: () => void;
}

export function Results({ result, isPb, onRestart, onNext }: Props) {
  useEffect(() => {
    if (isPb) {
      confetti({
        particleCount: 160,
        spread: 100,
        origin: { y: 0.2 },
        colors: ["#a78bfa", "#60a5fa", "#34d399", "#fbbf24", "#f472b6"],
        disableForReducedMotion: true,
      });
    }
  }, [isPb]);

  const share = async () => {
    const txt = `I just hit ${Math.round(result.wpm)} WPM with ${Math.round(result.accuracy)}% accuracy on Haste ⌨️`;
    try {
      if (navigator.share) await navigator.share({ text: txt });
      else await navigator.clipboard.writeText(txt);
    } catch {
      /* noop */
    }
  };

  const small = [
    { label: "raw", value: fmt(result.rawWpm, 0) },
    { label: "consistency", value: fmt(result.consistency, 0) + "%" },
    { label: "time", value: fmt(result.duration, 1) + "s" },
    {
      label: "chars",
      value: `${result.correctChars}/${result.incorrectChars}/${result.extraChars}`,
      hint: "correct / wrong / extra",
    },
  ];

  const ease = [0.22, 1, 0.36, 1] as const;
  const stagger = (i: number) => ({
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, ease, delay: 0.06 * i },
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      className="mx-auto w-full max-w-5xl space-y-5"
    >
      {/* Hero scoreboard */}
      <motion.div
        {...stagger(0)}
        className="glass-strong relative overflow-hidden rounded-3xl p-8 sm:p-10 shadow-elevated"
      >
        {/* Background glows */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 -right-28 size-96 rounded-full opacity-30 blur-3xl"
          style={{ background: "radial-gradient(circle, var(--color-primary), transparent 70%)" }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-32 -left-28 size-80 rounded-full opacity-20 blur-3xl"
          style={{ background: "radial-gradient(circle, var(--color-accent), transparent 70%)" }}
        />

        {/* Top bar */}
        <div className="relative flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            <Sparkles className="size-3.5 text-primary" />
            test complete
          </div>
          {isPb && (
            <motion.div
              initial={{ scale: 0.6, opacity: 0, rotate: -6 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 250, damping: 16, delay: 0.15 }}
              className="flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3.5 py-1.5 text-xs font-medium text-primary shadow-glow"
            >
              <Crown className="size-3.5" /> New personal best
            </motion.div>
          )}
        </div>

        {/* Main WPM + Accuracy */}
        <div className="relative grid gap-8 sm:grid-cols-2 mb-8">
          <BigStat label="wpm" value={fmt(result.wpm, 0)} accent />
          <BigStat label="accuracy" value={fmt(result.accuracy, 1) + "%"} />
        </div>

        {/* Sub-stats */}
        <div className="relative grid gap-2.5 sm:grid-cols-4 mb-8">
          {small.map((s) => (
            <div
              key={s.label}
              className="group rounded-2xl border border-border/50 bg-background/25 px-4 py-3.5 backdrop-blur transition-colors hover:border-border hover:bg-background/40"
            >
              <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                {s.label}
              </div>
              <div className="mt-1.5 font-mono text-xl tabular-nums text-foreground">
                {s.value}
              </div>
              {s.hint && (
                <div className="mt-1 text-[9px] text-muted-foreground/60">{s.hint}</div>
              )}
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="relative flex flex-wrap gap-2">
          <Button size="sm" onClick={onRestart} className="gap-1.5 rounded-xl">
            <Repeat className="size-3.5" /> Next test
            <kbd className="ml-1 rounded border border-primary-foreground/20 bg-primary-foreground/10 px-1.5 py-0.5 text-[10px]">
              Tab
            </kbd>
          </Button>
          <Button variant="ghost" size="sm" onClick={share} className="gap-1.5 rounded-xl hover:bg-accent/40">
            <Share2 className="size-3.5" /> Share
          </Button>
        </div>
      </motion.div>

      {/* Performance graph */}
      <motion.div {...stagger(1)} className="glass rounded-3xl p-6 shadow-elevated">
        <div className="mb-4 flex items-center justify-between">
          <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            Performance over time
          </div>
          <div className="flex items-center gap-4 text-[10px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-primary" /> wpm
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-muted-foreground" /> raw
            </span>
          </div>
        </div>
        <PerformanceGraph data={result.timeline} />
      </motion.div>

      {/* Heatmap + problem keys */}
      <div className="grid gap-4 md:grid-cols-2">
        <motion.div {...stagger(2)} className="glass rounded-3xl p-6">
          <div className="mb-4 text-xs uppercase tracking-[0.18em] text-muted-foreground">
            Keyboard heatmap
          </div>
          <Heatmap result={result} />
        </motion.div>
        <motion.div {...stagger(3)} className="glass rounded-3xl p-6">
          <div className="mb-4 text-xs uppercase tracking-[0.18em] text-muted-foreground">
            Problem keys
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(result.keyErrors)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 10)
              .map(([k, v]) => (
                <div
                  key={k}
                  className="flex items-center gap-2 rounded-xl border border-border/60 bg-surface/50 px-3 py-1.5 text-sm transition-colors hover:border-border"
                >
                  <span className="font-mono uppercase">{k === " " ? "␣" : k === "\u0000" ? "skip" : k}</span>
                  <span className="text-xs text-muted-foreground">{v}</span>
                </div>
              ))}
            {Object.keys(result.keyErrors).length === 0 && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="text-base">✓</span> No errors — a clean run!
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

function BigStat({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
        {label}
      </div>
      <div
        className={
          "mt-2 font-mono text-7xl font-light leading-none tabular-nums sm:text-8xl " +
          (accent
            ? "bg-gradient-to-br from-primary via-primary/80 to-primary/40 bg-clip-text text-transparent"
            : "text-foreground")
        }
      >
        {value}
      </div>
    </div>
  );
}
