import { ANXIETY_COLORS, MOOD_LABELS, moodHex } from "@/lib/constants";

/**
 * Returns the label + hex color for a mood value in one call.
 * Used by MoodChart tooltips and MoodLogForm confirmation.
 *
 * @example
 * const { label, hex } = moodInfo(7);
 * // { label: "Good", hex: "#2e86c1" }
 */
export function moodInfo(mood: number): { label: string; hex: string } {
  return {
    label: MOOD_LABELS[mood] ?? "Unknown",
    hex: moodHex(mood),
  };
}

/**
 * Formats a mood number for display: "7 / 10 — Good"
 * Used in StatsCard and StreakWidget.
 */
export function formatMoodScore(mood: number): string {
  const label = MOOD_LABELS[mood] ?? "";
  return `${mood} / 10 — ${label}`;
}

/**
 * Formats an anxiety level for display: "3 / 5 — Moderate"
 */
export function formatAnxietyLevel(level: number): string {
  const labels: Record<number, string> = {
    1: "Minimal",
    2: "Mild",
    3: "Moderate",
    4: "Severe",
    5: "Extreme",
  };
  return `${level} / 5 — ${labels[level] ?? "Unknown"}`;
}

/**
 * Returns the hex color for an anxiety level.
 * Delegates to ANXIETY_COLORS from constants — single source of truth.
 */
export function anxietyHex(level: number): string {
  return ANXIETY_COLORS[level] ?? "#888780";
}

/**
 * Converts a mood history row array into the shape Recharts expects.
 * Recharts Area/Line needs { date, mood, fill } objects.
 *
 * @example
 * const chartData = toMoodChartData(rows);
 * <AreaChart data={chartData}>
 *   <Area dataKey="mood" stroke={chartData[0]?.fill ?? "#6aad2a"} />
 * </AreaChart>
 */
export function toMoodChartData(
  rows: { date: string; avgMood: number }[],
): { date: string; mood: number; fill: string }[] {
  return rows.map((r) => ({
    date: r.date,
    mood: Number(r.avgMood),
    fill: moodHex(Math.round(Number(r.avgMood))),
  }));
}

/**
 * Converts anxiety checkin rows for Recharts.
 * Returns { date, level, fill } objects.
 */
export function toAnxietyChartData(
  rows: { createdAt: Date | string; level: number }[],
): { date: string; level: number; fill: string }[] {
  return rows.map((r) => ({
    date: typeof r.createdAt === "string" ? r.createdAt : r.createdAt.toISOString(),
    level: r.level,
    fill: anxietyHex(r.level),
  }));
}