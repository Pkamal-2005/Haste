import { Flame, Trophy, Activity } from "lucide-react";
import { useAnalytics } from "@/stores/analytics";

export function HeaderStats() {
  const { streak, bestWpm, results } = useAnalytics();
  const avgWpm =
    results.length > 0
      ? Math.round(results.reduce((s, r) => s + r.wpm, 0) / results.length)
      : 0;

  const items = [
    { icon: Flame, label: "streak", value: streak, title: `${streak} day streak` },
    { icon: Trophy, label: "best", value: Math.round(bestWpm), title: `Best: ${Math.round(bestWpm)} WPM` },
    { icon: Activity, label: "avg", value: avgWpm, title: `Average: ${avgWpm} WPM` },
  ];

  return (
    <div className="flex items-center gap-0.5">
      {items.map((it) => (
        <button
          key={it.label}
          title={it.title}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-muted-foreground/70 transition-all hover:bg-accent/40 hover:text-foreground cursor-default"
        >
          <it.icon className="size-3.5" />
          <span className="font-mono tabular-nums">{it.value}</span>
          <span className="hidden sm:inline text-muted-foreground/50">{it.label}</span>
        </button>
      ))}
    </div>
  );
}
