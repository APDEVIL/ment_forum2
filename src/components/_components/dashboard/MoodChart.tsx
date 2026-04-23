"use client";
import React from "react";
import { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/utils/cn";
import { api } from "@/trpc/react";
import { toMoodChartData } from "@/utils/formatMood";
import { formatChartDate } from "@/utils/formatDate";
import { MOOD_LABELS, moodHex } from "@/lib/constants";

type Range = 7 | 30 | 90;

interface MoodChartProps {
  className?: string;
}

export function MoodChart({ className }: MoodChartProps) {
  const [range, setRange] = useState<Range>(30);

  const { data: rows, isPending } = api.user.getMoodHistory.useQuery(
    { days: range },
    { staleTime: 5 * 60 * 1000 },
  );

  const chartData = rows ? toMoodChartData(rows) : [];

  return (
    <div
      className={cn(
        "rounded-2xl border border-[var(--surface-5)] bg-[var(--surface-1)] p-5",
        className,
      )}
    >
      {/* Header + range selector */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-[var(--text-secondary)]">
          Mood history
        </p>
        <div className="flex items-center gap-1 rounded-xl bg-[var(--surface-2)] p-1">
          {([7, 30, 90] as Range[]).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={cn(
                "rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
                range === r
                  ? "bg-[var(--surface-4)] text-[var(--text-primary)]"
                  : "text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]",
              )}
            >
              {r}d
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      {isPending ? (
        <Skeleton className="h-48 w-full rounded-xl bg-[var(--surface-3)]" />
      ) : chartData.length === 0 ? (
        <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-[var(--surface-5)]">
          <p className="text-sm text-[var(--text-tertiary)]">
            No mood data yet — start logging to see your chart.
          </p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={192}>
          <AreaChart
            data={chartData}
            margin={{ top: 4, right: 4, left: -28, bottom: 0 }}
          >
            <defs>
              <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#6aad2a" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#6aad2a" stopOpacity={0}    />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--surface-5)"
              vertical={false}
            />

            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--text-tertiary)", fontSize: 11 }}
              tickFormatter={(v: string) =>
                formatChartDate(v, range === 7 ? "week" : "month")
              }
              interval={range === 7 ? 0 : range === 30 ? 5 : 14}
            />

            <YAxis
              domain={[1, 10]}
              ticks={[1, 3, 5, 7, 10]}
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--text-tertiary)", fontSize: 11 }}
            />

            <Tooltip content={<MoodTooltip />} />

            <Area
              type="monotone"
              dataKey="mood"
              stroke="#6aad2a"
              strokeWidth={2}
              fill="url(#moodGradient)"
              dot={(props) => {
                const { cx, cy, payload } = props as {
                  cx: number;
                  cy: number;
                  payload: { mood: number };
                };
                return (
                  <circle
                    key={`dot-${cx}-${cy}`}
                    cx={cx}
                    cy={cy}
                    r={3}
                    fill={moodHex(Math.round(payload.mood))}
                    stroke="var(--surface-1)"
                    strokeWidth={1.5}
                  />
                );
              }}
              activeDot={{ r: 5, strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

// ── Custom tooltip ────────────────────────────────────────────────────────────

interface MoodTooltipProps {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
}

function MoodTooltip({ active, payload, label }: MoodTooltipProps) {
  if (!active || !payload?.length) return null;

  const mood   = payload[0]?.value ?? 0;
  const rounded = Math.round(mood);
  const moodLabel = MOOD_LABELS[rounded] ?? "";

  return (
    <div className="rounded-xl border border-[var(--surface-5)] bg-[var(--surface-2)] px-3 py-2 shadow-lg">
      <p className="text-xs text-[var(--text-tertiary)]">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
        {mood.toFixed(1)} / 10
      </p>
      <p className="text-xs text-[var(--text-secondary)]">{moodLabel}</p>
    </div>
  );
}