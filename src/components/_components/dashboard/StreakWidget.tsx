"use client";

import { Flame, TrendingUp, CheckCircle2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/utils/cn";
import { useMoodStreak } from "@/hooks/useMoodStreak";

interface StreakWidgetProps {
  className?: string;
}

export function StreakWidget({ className }: StreakWidgetProps) {
  const {
    currentStreak,
    longestStreak,
    weekAverage,
    loggedToday,
    isPending,
  } = useMoodStreak();

  if (isPending) {
    return (
      <div className={cn("rounded-2xl border border-[var(--surface-5)] bg-[var(--surface-1)] p-5", className)}>
        <Skeleton className="mb-4 h-4 w-32 bg-[var(--surface-3)]" />
        <Skeleton className="h-12 w-24 bg-[var(--surface-3)]" />
        <div className="mt-4 flex gap-4">
          <Skeleton className="h-10 w-28 bg-[var(--surface-3)]" />
          <Skeleton className="h-10 w-28 bg-[var(--surface-3)]" />
        </div>
      </div>
    );
  }

  const hasStreak = currentStreak > 0;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-[var(--surface-5)] bg-[var(--surface-1)] p-5",
        hasStreak && "border-[color-mix(in_oklch,var(--green-400)_25%,transparent)]",
        className,
      )}
    >
      {/* Subtle background glow when streak is active */}
      {hasStreak && (
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            background: "radial-gradient(ellipse at top left, var(--green-400) 0%, transparent 70%)",
          }}
          aria-hidden="true"
        />
      )}

      {/* Header */}
      <p className="mb-3 text-sm font-medium text-[var(--text-secondary)]">
        Mood streak
      </p>

      {/* Main streak number */}
      <div className="flex items-end gap-2">
        <Flame
          className={cn(
            "h-8 w-8 shrink-0",
            hasStreak ? "text-[var(--color-warning)]" : "text-[var(--text-tertiary)]",
          )}
          aria-hidden="true"
        />
        <p className="text-4xl font-bold tabular-nums text-[var(--text-primary)]">
          {currentStreak}
        </p>
        <p className="mb-1 text-sm text-[var(--text-secondary)]">
          {currentStreak === 1 ? "day" : "days"}
        </p>
      </div>

      {/* Today badge */}
      <div className="mt-2">
        {loggedToday ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[color-mix(in_oklch,var(--green-400)_12%,transparent)] px-2.5 py-0.5 text-xs font-medium text-[var(--green-300)]">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Logged today
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-3)] px-2.5 py-0.5 text-xs text-[var(--text-tertiary)]">
            Not logged today yet
          </span>
        )}
      </div>

      {/* Stats row */}
      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--surface-5)] pt-4">
        <div>
          <p className="text-xs text-[var(--text-tertiary)]">Longest streak</p>
          <p className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-[var(--text-primary)]">
            <TrendingUp className="h-3.5 w-3.5 text-[var(--green-400)]" aria-hidden="true" />
            {longestStreak} {longestStreak === 1 ? "day" : "days"}
          </p>
        </div>
        <div>
          <p className="text-xs text-[var(--text-tertiary)]">7-day avg mood</p>
          <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
            {weekAverage !== null ? `${weekAverage} / 10` : "—"}
          </p>
        </div>
      </div>
    </div>
  );
}