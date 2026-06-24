import { motion, AnimatePresence } from "framer-motion";

interface Stat {
  label: string;
  value: string | number;
  hint?: string;
}

export function LiveStats({ stats }: { stats: Stat[] }) {
  return (
    <div className="flex flex-wrap items-end justify-center gap-x-10 gap-y-3">
      {stats.map((s) => (
        <div key={s.label} className="flex flex-col items-center">
          <span className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground/70">
            {s.label}
          </span>
          <AnimatePresence mode="popLayout">
            <motion.span
              key={String(s.value)}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="mt-0.5 font-mono text-4xl font-light tabular-nums leading-none text-foreground/80"
            >
              {s.value}
            </motion.span>
          </AnimatePresence>
          {s.hint && (
            <span className="mt-1 text-[10px] text-muted-foreground/60">{s.hint}</span>
          )}
        </div>
      ))}
    </div>
  );
}
