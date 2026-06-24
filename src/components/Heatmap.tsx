import type { TestResult } from "@/lib/types";

const ROWS = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["z", "x", "c", "v", "b", "n", "m"],
];

export function Heatmap({ result }: { result: TestResult }) {
  const keys: Record<string, { err: number; att: number }> = {};
  for (const [k, v] of Object.entries(result.keyAttempts)) {
    keys[k.toLowerCase()] = { att: v, err: 0 };
  }
  for (const [k, v] of Object.entries(result.keyErrors)) {
    const low = k.toLowerCase();
    keys[low] = { att: keys[low]?.att ?? v, err: v };
  }

  return (
    <div className="flex flex-col gap-1.5">
      {ROWS.map((row, i) => (
        <div key={i} className="flex justify-center gap-1.5" style={{ paddingLeft: i * 14 }}>
          {row.map((k) => {
            const d = keys[k];
            const att = d?.att ?? 0;
            const err = d?.err ?? 0;
            const errRate = att > 0 ? err / att : 0;
            const intensity = Math.min(1, errRate * 3);
            const bg = att === 0
              ? "var(--color-muted)"
              : `color-mix(in oklab, var(--color-incorrect) ${Math.round(intensity * 80)}%, var(--color-surface-elevated))`;
            return (
              <div
                key={k}
                className="grid h-9 w-9 place-items-center rounded-md text-xs font-mono uppercase text-foreground/80 transition-colors"
                style={{ background: bg }}
                title={att ? `${k.toUpperCase()} — ${att} typed, ${err} errors` : k.toUpperCase()}
              >
                {k}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
