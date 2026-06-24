import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Maximize2, Minimize2, RotateCcw, Settings as SettingsIcon } from "lucide-react";
import { Logo } from "@/components/Logo";
import { toast } from "sonner";

import { useTypingTest } from "@/hooks/useTypingTest";
import { useAnalytics } from "@/stores/analytics";
import { ModeBar } from "@/components/ModeBar";
import { TypingDisplay } from "@/components/TypingDisplay";
import { LiveStats } from "@/components/LiveStats";
import { Results } from "@/components/Results";
import { SettingsPanel } from "@/components/SettingsPanel";
import { HeaderStats } from "@/components/HeaderStats";
import { ThemeApplier } from "@/components/ThemeApplier";
import { Toaster } from "@/components/ui/sonner";
import { fmt } from "@/lib/calc";
import type { TestConfig } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Haste — A premium typing experience" },
      {
        name: "description",
        content:
          "Haste is a minimalist, lightning-fast typing test. Measure WPM, accuracy, and consistency with a beautiful, modern interface.",
      },
      { property: "og:title", content: "Haste — A premium typing experience" },
      {
        property: "og:description",
        content: "Measure WPM, accuracy, and consistency in a minimalist, modern interface.",
      },
    ],
  }),
  component: App,
});

const DEFAULT_CFG: TestConfig = {
  mode: "time",
  modifier: "none",
  duration: 30,
  wordCount: 25,
};

function App() {
  const [cfg, setCfg] = useState<TestConfig>(DEFAULT_CFG);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [zenMode, setZenMode] = useState(false);
  const hiddenInputRef = useRef<HTMLInputElement>(null);

  const { text, typed, status, elapsed, result, handleKey, reset } = useTypingTest(cfg);
  const addResult = useAnalytics((s) => s.addResult);
  const [isPb, setIsPb] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);

  // Save result once on finish
  useEffect(() => {
    if (status === "finished" && result && result.id !== savedId) {
      const { newAchievements, isPb: pb } = addResult(result);
      setIsPb(pb);
      setSavedId(result.id);
      newAchievements.forEach((a) => {
        toast(`🏆 ${a.title}`, { description: a.description });
      });
    }
  }, [status, result, savedId, addResult]);

  const focusInput = useCallback(() => {
    hiddenInputRef.current?.focus();
  }, []);

  // Auto focus on mount and when status changes
  useEffect(() => {
    focusInput();
  }, [focusInput, status]);

  // Refocus when zen mode changes — the button click steals focus from the hidden input
  useEffect(() => {
    const timer = setTimeout(() => focusInput(), 50);
    return () => clearTimeout(timer);
  }, [zenMode, focusInput]);

  // Refocus when settings panel closes
  useEffect(() => {
    if (!settingsOpen) {
      const timer = setTimeout(() => focusInput(), 50);
      return () => clearTimeout(timer);
    }
  }, [settingsOpen, focusInput]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Tab") {
        e.preventDefault();
        // Don't reset while settings is open
        if (settingsOpen) return;
        reset();
        setIsPb(false);
        setSavedId(null);
        focusInput();
        return;
      }
      if (e.key === "Escape") {
        if (settingsOpen) { setSettingsOpen(false); return; }
        setZenMode((v) => !v);
        return;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [reset, focusInput, settingsOpen]);

  const liveStats = useMemo(() => {
    if (cfg.mode === "time") {
      const remaining = Math.max(0, cfg.duration - elapsed);
      return [{ label: "time", value: fmt(remaining, 0) }];
    }
    const total = cfg.mode === "words" ? cfg.wordCount : text.split(" ").length;
    // Count only fully-completed words (spaces typed, excluding null-placeholders)
    let completedWords = 0;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] === " ") completedWords++;
    }
    return [{ label: "words", value: `${Math.min(completedWords, total)} / ${total}` }];
  }, [cfg, elapsed, typed, text]);

  const showResults = status === "finished" && result;
  const hideChrome = zenMode;

  const handleRestart = useCallback(() => {
    reset();
    setIsPb(false);
    setSavedId(null);
    focusInput();
  }, [reset, focusInput]);

  return (
    <>
      <ThemeApplier />
      <Toaster position="bottom-right" />
      <div className="bg-blobs" />
      <div className="noise-overlay" />

      {/* Hidden input that captures all keystrokes */}
      <input
        ref={hiddenInputRef}
        type="text"
        autoFocus
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        value=""
        readOnly
        onKeyDown={(e) => {
          if (e.ctrlKey || e.metaKey || e.altKey) return;
          if (e.key === "Backspace") {
            e.preventDefault();
            handleKey("Backspace");
            return;
          }
          if (e.key === " " || e.key === "Spacebar") {
            e.preventDefault();
            handleKey(" ");
            return;
          }
          if (e.key.length === 1 && !e.nativeEvent.isComposing) {
            e.preventDefault();
            handleKey(e.key);
          }
        }}
        onPaste={(e) => {
          e.preventDefault();
          const pasted = e.clipboardData.getData("text/plain");
          for (const ch of pasted) handleKey(ch);
        }}
        className="sr-only"
        aria-label="Typing input"
      />

      <div className="relative z-10 flex min-h-screen flex-col">
        {/* Header */}
        <AnimatePresence>
          {!hideChrome && (
            <motion.header
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="sticky top-0 z-30 px-4 pt-4"
            >
              <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-2xl border border-border/50 bg-background/50 px-4 py-2.5 backdrop-blur-2xl shadow-[0_8px_40px_-12px_rgba(0,0,0,0.5)]">
                <div className="flex items-center gap-2.5">
                  <Logo className="size-8" />
                  <span className="text-sm font-semibold tracking-tight">Haste</span>
                </div>
                <div className="flex items-center gap-1">
                  <HeaderStats />
                  <div className="mx-2 h-4 w-px bg-border/70" />
                  <IconBtn
                    label={zenMode ? "Exit zen" : "Zen mode"}
                    onClick={() => setZenMode((v) => !v)}
                  >
                    {zenMode ? (
                      <Minimize2 className="size-3.5" />
                    ) : (
                      <Maximize2 className="size-3.5" />
                    )}
                  </IconBtn>
                  <IconBtn label="Settings" onClick={() => setSettingsOpen(true)}>
                    <SettingsIcon className="size-3.5" />
                  </IconBtn>
                </div>
              </div>
            </motion.header>
          )}
        </AnimatePresence>

        {/* Main content */}
        <main
          className={cn(
            "flex flex-1 flex-col items-center justify-center px-4 pb-16",
            hideChrome ? "pt-0" : "pt-6",
          )}
          onClick={focusInput}
          onMouseDown={(e) => {
            // Prevent clicks inside main from stealing focus from the hidden input
            // unless the user is clicking an interactive element
            const target = e.target as HTMLElement;
            const isInteractive = target.closest("button, a, input, select, textarea, [role='button']");
            if (!isInteractive) e.preventDefault();
          }}
        >
          <div className="w-full max-w-5xl">
            <AnimatePresence mode="wait">
              {!showResults ? (
                <motion.div
                  key="test"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-6"
                >
                  {/* Mode bar */}
                  <AnimatePresence>
                    {!hideChrome && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="flex justify-center"
                      >
                        <ModeBar config={cfg} onChange={setCfg} />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Live stats */}
                  <div className="flex min-h-[3.5rem] items-center justify-center">
                    <AnimatePresence mode="wait">
                      {(status === "running" || status === "idle") && (
                        <motion.div
                          key="stats"
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: status === "running" ? 1 : 0.4, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ duration: 0.2 }}
                        >
                          <LiveStats stats={liveStats} />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Typing area */}
                  <div className="typing-card relative overflow-hidden rounded-3xl p-8 sm:p-10">
                    {/* Subtle top gradient */}
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-b from-primary/[0.03] via-transparent to-transparent"
                    />
                    {/* Focus indicator — glows when active */}
                    <div
                      aria-hidden
                      className={cn(
                        "pointer-events-none absolute inset-0 rounded-3xl transition-opacity duration-500",
                        status === "running"
                          ? "opacity-100 shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_20%,transparent)]"
                          : "opacity-0",
                      )}
                    />
                    <div className="relative">
                      <TypingDisplay
                        text={text}
                        typed={typed}
                        active={status === "running"}
                      />
                    </div>
                  </div>

                  {/* Footer hints */}
                  {!hideChrome && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.2 }}
                      className="flex flex-wrap items-center justify-center gap-5 text-xs text-muted-foreground/60"
                    >
                      <button
                        onClick={handleRestart}
                        className="group flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-all hover:bg-accent/30 hover:text-foreground hover:cursor-pointer"
                      >
                        <RotateCcw className="size-3 transition-transform group-hover:rotate-[-180deg] duration-500" />
                        restart
                        <kbd className="rounded border border-border/60 bg-muted/50 px-1.5 py-0.5 text-[10px]">
                          tab
                        </kbd>
                      </button>
                      <span className="opacity-40">·</span>
                      <span className="flex items-center gap-1.5">
                        zen mode
                        <kbd className="rounded border border-border/60 bg-muted/50 px-1.5 py-0.5 text-[10px]">
                          esc
                        </kbd>
                      </span>
                    </motion.div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="results"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Results
                    result={result!}
                    isPb={isPb}
                    onRestart={handleRestart}
                    onNext={handleRestart}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* Zen mode exit hint */}
      <AnimatePresence>
        {zenMode && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="pointer-events-none fixed inset-x-0 bottom-6 z-20 flex justify-center text-xs"
          >
            <span className="flex items-center gap-1.5 rounded-lg border border-border/40 bg-background/70 px-3 py-1.5 text-muted-foreground backdrop-blur">
              press{" "}
              <kbd className="rounded border border-border/60 bg-muted/50 px-1.5 py-0.5 text-[10px]">
                esc
              </kbd>{" "}
              to exit zen
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <SettingsPanel open={settingsOpen} onOpenChange={setSettingsOpen} />
    </>
  );
}

function IconBtn({
  children,
  label,
  onClick,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className="grid size-8 place-items-center rounded-lg text-muted-foreground transition-all hover:bg-accent/50 hover:text-foreground hover:cursor-pointer hover:scale-105 active:scale-95"
    >
      {children}
    </button>
  );
}
