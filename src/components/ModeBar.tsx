import type { TestConfig, TestMode, TestModifier } from "@/lib/types";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { AtSign, Code2, Hash, Quote, Timer, Type } from "lucide-react";

const MODES: { id: TestMode; label: string; icon: React.ElementType }[] = [
  { id: "time", label: "time", icon: Timer },
  { id: "words", label: "words", icon: Type },
  { id: "quote", label: "quote", icon: Quote },
  { id: "code", label: "code", icon: Code2 },
];

const TIMES = [15, 30, 60, 120];
const COUNTS = [10, 25, 50, 100, 200];

interface Props {
  config: TestConfig;
  onChange: (c: TestConfig) => void;
}

function Pill({
  active,
  onClick,
  children,
}: {
  active?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "relative rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-150",
        "hover:cursor-pointer active:scale-95",
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground/80",
      )}
    >
      {active && (
        <motion.div
          layoutId="pill-active"
          className="absolute inset-0 rounded-full bg-accent/80"
          transition={{ type: "spring", stiffness: 400, damping: 35 }}
        />
      )}
      <span className="relative z-10 flex items-center gap-1.5">{children}</span>
    </button>
  );
}

const Divider = () => <div className="mx-0.5 h-4 w-px bg-border/60 self-center" />;

export function ModeBar({ config, onChange }: Props) {
  const setMode = (mode: TestMode) => onChange({ ...config, mode });
  const setMod = (modifier: TestModifier) =>
    onChange({ ...config, modifier: config.modifier === modifier ? "none" : modifier });

  return (
    <div className="glass mx-auto flex w-fit flex-wrap items-center justify-center gap-0.5 rounded-full p-1.5 shadow-elevated">
      {(config.mode === "time" || config.mode === "words") && (
        <>
          <Pill
            active={config.modifier === "punctuation"}
            onClick={() => setMod("punctuation")}
          >
            <AtSign className="size-3" /> punctuation
          </Pill>
          <Pill active={config.modifier === "numbers"} onClick={() => setMod("numbers")}>
            <Hash className="size-3" /> numbers
          </Pill>
          <Divider />
        </>
      )}

      {MODES.map((m) => (
        <Pill key={m.id} active={config.mode === m.id} onClick={() => setMode(m.id)}>
          <m.icon className="size-3" /> {m.label}
        </Pill>
      ))}

      {(config.mode === "time" || config.mode === "words") && (
        <>
          <Divider />
          {(config.mode === "time" ? TIMES : COUNTS).map((n) => {
            const active =
              config.mode === "time" ? config.duration === n : config.wordCount === n;
            return (
              <Pill
                key={n}
                active={active}
                onClick={() =>
                  onChange(
                    config.mode === "time"
                      ? { ...config, duration: n }
                      : { ...config, wordCount: n },
                  )
                }
              >
                {n}
              </Pill>
            );
          })}
        </>
      )}
    </div>
  );
}
