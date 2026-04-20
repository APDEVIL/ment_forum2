"use client";

import { useMemo } from "react";
import { api } from "@/trpc/react";

export interface MoodStreakResult {
  /** Consecutive days with at least one mood log, ending today. */
  currentStreak: number;
  /** Longest streak ever recorded for this user. */
  longestStreak: number;
  /** Average mood over the last 7 days (null if no data). */
  weekAverage: number | null;
  /** Average mood over the last 30 days (null if no data). */
  monthAverage: number | null;
  /** Whether the user has already logged mood today. */
  loggedToday: boolean;
  isPending: boolean;
}

/**
 * Derives streak and average stats from the mood history query.
 * Pulls 90 days of history so streak calculation is accurate.
 *
 * All computation is done client-side from the returned rows — avoids
 * a separate round-trip and keeps the server query simple.
 */
export function useMoodStreak(): MoodStreakResult {
  const { data: rows, isPending } = api.user.getMoodHistory.useQuery(
    { days: 90 },
    { staleTime: 5 * 60 * 1000 }, // re-fetch at most every 5 min
  );

  return useMemo(() => {
    if (!rows || rows.length === 0) {
      return {
        currentStreak: 0,
        longestStreak: 0,
        weekAverage: null,
        monthAverage: null,
        loggedToday: false,
        isPending,
      };
    }

    // rows are ordered oldest → newest (from the router query)
    // Sort newest → oldest for streak walk
    const sorted = [...rows].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );

    const today = new Date().toISOString().split("T")[0]!;
    const loggedToday = sorted[0]?.date === today;

    // Current streak: consecutive days from today (or yesterday) backwards
    let currentStreak = 0;
    let expected = today;

    for (const row of sorted) {
      if (row.date === expected) {
        currentStreak++;
        const d = new Date(expected);
        d.setDate(d.getDate() - 1);
        expected = d.toISOString().split("T")[0]!;
      } else {
        break;
      }
    }

    // Longest streak: walk all rows
    let longestStreak = 0;
    let runLength = 0;
    const allSorted = [...rows].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );

    for (let i = 0; i < allSorted.length; i++) {
      if (i === 0) {
        runLength = 1;
      } else {
        const prev = new Date(allSorted[i - 1]!.date);
        const curr = new Date(allSorted[i]!.date);
        const diffDays = Math.round(
          (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24),
        );
        runLength = diffDays === 1 ? runLength + 1 : 1;
      }
      longestStreak = Math.max(longestStreak, runLength);
    }

    // Averages
    const cutoff7 = new Date();
    cutoff7.setDate(cutoff7.getDate() - 7);
    const cutoff30 = new Date();
    cutoff30.setDate(cutoff30.getDate() - 30);

    const week = rows.filter((r) => new Date(r.date) >= cutoff7);
    const month = rows.filter((r) => new Date(r.date) >= cutoff30);

    const avg = (arr: typeof rows) =>
      arr.length > 0
        ? Math.round(
            (arr.reduce((sum, r) => sum + Number(r.avgMood), 0) / arr.length) *
              10,
          ) / 10
        : null;

    return {
      currentStreak,
      longestStreak,
      weekAverage: avg(week),
      monthAverage: avg(month),
      loggedToday,
      isPending,
    };
  }, [rows, isPending]);
}