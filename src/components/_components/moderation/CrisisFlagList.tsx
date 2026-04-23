"use client";

import { toast } from "sonner";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/_components/shared/EmptyState";
import { ErrorState } from "@/components/_components/shared/ErrorState";
import { cn } from "@/utils/cn";
import { formatRelative } from "@/utils/formatDate";
import { truncate } from "@/utils/truncate";
import { api, type RouterOutputs } from "@/trpc/react";

type CrisisFlag     = RouterOutputs["moderation"]["listCrisisFlags"][number];
type CrisisSeverity = CrisisFlag["severity"];

const SEVERITY_STYLES: Record<CrisisSeverity, { badge: string; border: string; icon: string }> = {
  low:      { badge: "bg-[color-mix(in_oklch,var(--color-info)_15%,transparent)] text-[var(--color-info)]",      border: "border-[color-mix(in_oklch,var(--color-info)_30%,transparent)]",      icon: "text-[var(--color-info)]"     },
  medium:   { badge: "bg-[color-mix(in_oklch,var(--color-warning)_15%,transparent)] text-[var(--color-warning)]",border: "border-[color-mix(in_oklch,var(--color-warning)_30%,transparent)]",   icon: "text-[var(--color-warning)]"  },
  high:     { badge: "bg-[color-mix(in_oklch,var(--color-danger)_15%,transparent)] text-[var(--color-danger)]",  border: "border-[color-mix(in_oklch,var(--color-danger)_30%,transparent)]",   icon: "text-[var(--color-danger)]"   },
  critical: { badge: "bg-[color-mix(in_oklch,var(--color-crisis)_20%,transparent)] text-[var(--color-crisis)]",  border: "border-[color-mix(in_oklch,var(--color-crisis)_45%,transparent)]",   icon: "text-[var(--color-crisis)]"   },
};

export function CrisisFlagList() {
  const utils = api.useUtils();

  const { data: flags, isPending, isError, refetch } =
    api.moderation.listCrisisFlags.useQuery();

  const { mutate: reviewFlag, isPending: isReviewing } =
    api.moderation.reviewCrisisFlag.useMutation({
      onSuccess: async () => {
        toast.success("Flag marked as reviewed.");
        await utils.moderation.listCrisisFlags.invalidate();
      },
      onError: () => toast.error("Couldn't update flag."),
    });

  if (isPending) return <CrisisFlagSkeleton />;
  if (isError)   return <ErrorState onRetry={() => refetch()} compact />;

  if (!flags || flags.length === 0) {
    return (
      <EmptyState
        icon="CheckCircle2"
        title="No pending crisis flags"
        description="All flagged posts have been reviewed."
        compact
      />
    );
  }

  return (
    <div className="space-y-3">
      {flags.map((flag) => {
        const styles = SEVERITY_STYLES[flag.severity];

        return (
          <div
            key={flag.id}
            className={cn(
              "rounded-2xl border bg-[var(--surface-1)] p-5 space-y-4",
              styles.border,
            )}
            role="article"
            aria-label={`Crisis flag — ${flag.severity} severity`}
          >
            {/* Header row */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <AlertTriangle
                  className={cn("h-5 w-5 shrink-0", styles.icon)}
                  aria-hidden="true"
                />
                <div>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide",
                      styles.badge,
                    )}
                  >
                    {flag.severity}
                  </span>
                  {flag.autoFlagged && (
                    <span className="ml-2 text-xs text-[var(--text-tertiary)]">
                      Auto-detected
                    </span>
                  )}
                </div>
              </div>

              <span className="text-xs text-[var(--text-tertiary)]">
                {formatRelative(flag.createdAt)}
              </span>
            </div>

            {/* Post preview */}
            {flag.post && (
              <div className="rounded-xl border border-[var(--surface-5)] bg-[var(--surface-2)] p-3 space-y-1.5">
                <p className="text-sm font-medium text-[var(--text-primary)] line-clamp-1">
                  {flag.post.title}
                </p>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)] line-clamp-3">
                  {truncate(flag.post.content, 280)}
                </p>
              </div>
            )}

            {/* Matched keywords */}
            {flag.matchedKeywords && flag.matchedKeywords.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                <span className="text-xs text-[var(--text-tertiary)]">
                  Triggered by:
                </span>
                {flag.matchedKeywords.map((kw) => (
                  <span
                    key={kw}
                    className="rounded-full bg-[color-mix(in_oklch,var(--color-danger)_10%,transparent)] px-2 py-0.5 text-xs font-medium text-[var(--color-danger)]"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            )}

            {/* Action row */}
            <div className="flex flex-wrap items-center gap-2">
              {flag.post && (
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="gap-1.5 border-[var(--surface-5)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <Link href={`/forum/${flag.post.id}`} target="_blank">
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    View post
                  </Link>
                </Button>
              )}

              <Button
                size="sm"
                disabled={isReviewing}
                onClick={() => reviewFlag({ flagId: flag.id })}
                className="gap-1.5 bg-[var(--green-400)] text-[var(--text-inverse)] hover:bg-[var(--green-500)]"
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Mark reviewed
              </Button>

              {/* Escalate to critical */}
              {flag.severity !== "critical" && (
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={isReviewing}
                  onClick={() =>
                    reviewFlag({ flagId: flag.id, severity: "critical" })
                  }
                  className="gap-1.5 text-[var(--color-danger)] hover:bg-[color-mix(in_oklch,var(--color-danger)_10%,transparent)]"
                >
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  Escalate to critical
                </Button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────

function CrisisFlagSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl border border-[var(--surface-5)] bg-[var(--surface-1)] p-5 space-y-3"
        >
          <div className="flex items-center gap-2.5">
            <Skeleton className="h-5 w-5 rounded bg-[var(--surface-3)]" />
            <Skeleton className="h-5 w-16 rounded-full bg-[var(--surface-3)]" />
          </div>
          <Skeleton className="h-16 w-full rounded-xl bg-[var(--surface-3)]" />
          <div className="flex gap-2">
            <Skeleton className="h-8 w-24 rounded-lg bg-[var(--surface-3)]" />
            <Skeleton className="h-8 w-28 rounded-lg bg-[var(--surface-3)]" />
          </div>
        </div>
      ))}
    </div>
  );
}