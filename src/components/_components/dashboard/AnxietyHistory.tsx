"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/_components/shared/EmptyState";
import { cn } from "@/utils/cn";
import { ANXIETY_COLORS, ANXIETY_LABELS, ANXIETY_TRIGGER_LABELS, type AnxietyTrigger } from "@/lib/constants";
import { formatRelative } from "@/utils/formatDate";
import { api } from "@/trpc/react";

interface AnxietyHistoryProps {
  limit?:    number;
  className?: string;
}

export function AnxietyHistory({ limit = 10, className }: AnxietyHistoryProps) {
  const { data: entries, isPending } = api.user.getAnxietyHistory.useQuery(
    { limit },
    { staleTime: 5 * 60 * 1000 },
  );

  if (isPending) return <AnxietyHistorySkeleton />;

  if (!entries || entries.length === 0) {
    return (
      <EmptyState
        icon="Wind"
        title="No check-ins yet"
        description="Complete your first anxiety check-in to start tracking patterns."
        compact
        className={className}
      />
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      {entries.map((entry) => {
        const hex   = ANXIETY_COLORS[entry.level] ?? "#888780";
        const label = ANXIETY_LABELS[entry.level] ?? "Unknown";

        return (
          <div
            key={entry.id}
            className="flex items-start gap-4 rounded-xl border border-[var(--surface-5)] bg-[var(--surface-1)] p-4"
          >
            {/* Level indicator */}
            <div
              className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl text-xs font-bold"
              style={{
                backgroundColor: `color-mix(in oklch, ${hex} 18%, transparent)`,
                color:           `color-mix(in oklch, ${hex} 85%, var(--text-primary))`,
              }}
              aria-label={`Anxiety level ${entry.level}: ${label}`}
            >
              <span className="text-lg leading-none">{entry.level}</span>
              <span className="text-[10px] opacity-80">/5</span>
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              {/* Level + date */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-[var(--text-primary)]">
                  {label}
                </span>
                <span className="shrink-0 text-xs text-[var(--text-tertiary)]">
                  {formatRelative(entry.createdAt)}
                </span>
              </div>

              {/* Trigger pills */}
              {entry.triggers.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {(entry.triggers as AnxietyTrigger[]).map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-[var(--surface-3)] px-2 py-0.5 text-xs text-[var(--text-secondary)]"
                    >
                      {ANXIETY_TRIGGER_LABELS[t] ?? t}
                    </span>
                  ))}
                </div>
              )}

              {/* Physical symptoms */}
              {entry.physicalSymptoms && (
                <p className="text-xs leading-relaxed text-[var(--text-tertiary)] line-clamp-2">
                  {entry.physicalSymptoms}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function AnxietyHistorySkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="flex gap-4 rounded-xl border border-[var(--surface-5)] bg-[var(--surface-1)] p-4"
        >
          <Skeleton className="h-10 w-10 shrink-0 rounded-xl bg-[var(--surface-3)]" />
          <div className="flex-1 space-y-2">
            <div className="flex justify-between">
              <Skeleton className="h-4 w-24 bg-[var(--surface-3)]" />
              <Skeleton className="h-3 w-16 bg-[var(--surface-3)]" />
            </div>
            <div className="flex gap-1.5">
              <Skeleton className="h-5 w-14 rounded-full bg-[var(--surface-3)]" />
              <Skeleton className="h-5 w-12 rounded-full bg-[var(--surface-3)]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}