import {
  format,
  formatDistanceToNow,
  isThisYear,
  isToday,
  isYesterday,
} from "date-fns";

/**
 * Smart relative timestamp for post/comment metadata.
 *
 * - < 1 min ago → "just now"
 * - < 60 min    → "23 minutes ago"
 * - today       → "Today at 2:34 PM"
 * - yesterday   → "Yesterday at 9:10 AM"
 * - this year   → "Mar 14 at 4:00 PM"
 * - older       → "14 Mar 2023"
 *
 * @example
 * <span>{formatRelative(post.createdAt)}</span>
 */
export function formatRelative(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const diffMs = Date.now() - d.getTime();
  const diffMin = diffMs / 60_000;

  if (diffMin < 1) return "just now";
  if (diffMin < 60) return formatDistanceToNow(d, { addSuffix: true });
  if (isToday(d)) return `Today at ${format(d, "h:mm a")}`;
  if (isYesterday(d)) return `Yesterday at ${format(d, "h:mm a")}`;
  if (isThisYear(d)) return format(d, "MMM d 'at' h:mm a");
  return format(d, "d MMM yyyy");
}

/**
 * Short date for chart x-axis labels and list section headers.
 * "Mon", "Tue" — for 7-day charts.
 * "Mar 14" — for 30/90-day charts.
 */
export function formatChartDate(
  date: Date | string,
  range: "week" | "month" | "quarter" = "month",
): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (range === "week") return format(d, "EEE");
  if (range === "month") return format(d, "MMM d");
  return format(d, "MMM d");
}

/**
 * ISO date string → "Monday, 14 March 2024"
 * Used in dashboard day headers and notification grouping.
 */
export function formatFullDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return format(d, "EEEE, d MMMM yyyy");
}

/**
 * Groups an array of items by their date (YYYY-MM-DD).
 * Useful for rendering notification lists and mood history grouped by day.
 *
 * @example
 * const grouped = groupByDate(notifications, n => n.createdAt);
 * // { "2024-03-14": [...], "2024-03-13": [...] }
 */
export function groupByDate<T>(
  items: T[],
  getDate: (item: T) => Date | string,
): Record<string, T[]> {
  return items.reduce<Record<string, T[]>>((acc, item) => {
    const d = getDate(item);
    const key = format(typeof d === "string" ? new Date(d) : d, "yyyy-MM-dd");
    (acc[key] ??= []).push(item);
    return acc;
  }, {});
}