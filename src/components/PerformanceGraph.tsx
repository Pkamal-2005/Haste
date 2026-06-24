import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { SecondSnapshot } from "@/lib/types";

export function PerformanceGraph({ data }: { data: SecondSnapshot[] }) {
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="wpmFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.45} />
              <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="rawFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-muted-foreground)" stopOpacity={0.18} />
              <stop offset="100%" stopColor="var(--color-muted-foreground)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="second" tick={{ fill: "var(--color-muted-foreground)", fontSize: 10 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: "var(--color-muted-foreground)", fontSize: 10 }} axisLine={false} tickLine={false} width={36} />
          <Tooltip
            contentStyle={{
              background: "var(--color-popover)",
              border: "1px solid var(--color-border)",
              borderRadius: 12,
              fontSize: 12,
            }}
            labelStyle={{ color: "var(--color-muted-foreground)" }}
          />
          <Area
            type="monotone"
            dataKey="rawWpm"
            name="raw"
            stroke="var(--color-muted-foreground)"
            strokeWidth={1.5}
            fill="url(#rawFill)"
            strokeDasharray="3 3"
          />
          <Area
            type="monotone"
            dataKey="wpm"
            name="wpm"
            stroke="var(--color-primary)"
            strokeWidth={2.5}
            fill="url(#wpmFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
