"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Flag, ChevronDown, Loader2, CheckCheck, X, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/_components/shared/EmptyState";
import { ErrorState } from "@/components/_components/shared/ErrorState";
import { InfiniteScrollTrigger } from "@/components/_components/shared/InfiniteScrollTrigger";
import { cn } from "@/utils/cn";
import { formatRelative } from "@/utils/formatDate";
import { REPORT_REASON_LABELS } from "@/lib/constants";
import { api, type RouterOutputs } from "@/trpc/react";
import Link from "next/link";

type ReportStatus  = "pending" | "reviewed" | "actioned" | "dismissed";
type ReportRow     = RouterOutputs["moderation"]["listReports"]["items"][number];

const STATUS_STYLES: Record<ReportStatus, string> = {
  pending:   "bg-[color-mix(in_oklch,var(--color-warning)_15%,transparent)] text-[var(--color-warning)]",
  reviewed:  "bg-[color-mix(in_oklch,var(--color-info)_15%,transparent)] text-[var(--color-info)]",
  actioned:  "bg-[color-mix(in_oklch,var(--green-400)_15%,transparent)] text-[var(--green-300)]",
  dismissed: "bg-[var(--surface-3)] text-[var(--text-tertiary)]",
};

export function ReportQueue() {
  const [statusFilter, setStatusFilter] = useState<ReportStatus>("pending");
  const utils = api.useUtils();

  const {
    data,
    isPending,
    isError,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = api.moderation.listReports.useInfiniteQuery(
    { limit: 20, status: statusFilter },
    { getNextPageParam: (last) => last.nextCursor ?? undefined },
  );

  const { mutate: updateStatus } = api.moderation.updateReportStatus.useMutation({
    onSuccess: async (_, { status }) => {
      toast.success(`Report marked as ${status}.`);
      await utils.moderation.listReports.invalidate();
    },
    onError: () => toast.error("Couldn't update report status."),
  });

  const reports = data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <div className="space-y-4">
      {/* Filter row */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          Report queue
        </h2>
        <Select
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v as ReportStatus)}
        >
          <SelectTrigger className="w-36 border-[var(--surface-5)] bg-[var(--surface-2)] text-sm text-[var(--text-primary)]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="border-[var(--surface-5)] bg-[var(--surface-2)]">
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="reviewed">Reviewed</SelectItem>
            <SelectItem value="actioned">Actioned</SelectItem>
            <SelectItem value="dismissed">Dismissed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      {isPending ? (
        <ReportQueueSkeleton />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} compact />
      ) : reports.length === 0 ? (
        <EmptyState
          icon="Flag"
          title="No reports"
          description={`No ${statusFilter} reports to review.`}
          compact
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[var(--surface-5)]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--surface-5)] bg-[var(--surface-2)]">
                <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-tertiary)]">Reason</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-tertiary)]">Target</th>
                <th className="hidden px-4 py-3 text-left text-xs font-medium text-[var(--text-tertiary)] md:table-cell">Reporter</th>
                <th className="hidden px-4 py-3 text-left text-xs font-medium text-[var(--text-tertiary)] lg:table-cell">Filed</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-tertiary)]">Status</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-[var(--text-tertiary)]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--surface-5)] bg-[var(--surface-1)]">
              {reports.map((report) => (
                <ReportRow
                  key={report.id}
                  report={report}
                  onStatusChange={(status) =>
                    updateStatus({ reportId: report.id, status })
                  }
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      <InfiniteScrollTrigger
        onLoadMore={fetchNextPage}
        hasNextPage={!!hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        endMessage="All reports loaded."
      />
    </div>
  );
}

// ── Table row ─────────────────────────────────────────────────────────────────

function ReportRow({
  report,
  onStatusChange,
}: {
  report: ReportRow;
  onStatusChange: (s: "reviewed" | "actioned" | "dismissed") => void;
}) {
  const status = report.status as ReportStatus;

  return (
    <tr className="transition-colors hover:bg-[var(--surface-2)]">
      {/* Reason */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          {report.reason === "crisis_concern" && (
            <Flag className="h-3.5 w-3.5 shrink-0 text-[var(--color-danger)]" aria-hidden="true" />
          )}
          <span
            className={cn(
              "text-xs font-medium",
              report.reason === "crisis_concern"
                ? "text-[var(--color-danger)]"
                : "text-[var(--text-primary)]",
            )}
          >
            {REPORT_REASON_LABELS[report.reason as keyof typeof REPORT_REASON_LABELS]}
          </span>
        </div>
        {report.details && (
          <p className="mt-0.5 line-clamp-1 max-w-48 text-xs text-[var(--text-tertiary)]">
            {report.details}
          </p>
        )}
      </td>

      {/* Target */}
      <td className="px-4 py-3">
        <Link
          href={
            report.targetType === "post"
              ? `/forum/${report.targetId}`
              : `/forum/comment/${report.targetId}`
          }
          target="_blank"
          className="flex items-center gap-1 rounded-md px-2 py-0.5 text-xs text-[var(--green-400)] hover:text-[var(--green-300)] transition-colors w-fit border border-[color-mix(in_oklch,var(--green-400)_30%,transparent)]"
        >
          <Eye className="h-3 w-3" aria-hidden="true" />
          View {report.targetType}
        </Link>
      </td>

      {/* Reporter */}
      <td className="hidden px-4 py-3 md:table-cell">
        <span className="text-xs text-[var(--text-secondary)]">
          {report.reporter?.name ?? "Unknown"}
        </span>
      </td>

      {/* Filed */}
      <td className="hidden px-4 py-3 lg:table-cell">
        <span className="text-xs text-[var(--text-tertiary)]">
          {formatRelative(report.createdAt)}
        </span>
      </td>

      {/* Status badge */}
      <td className="px-4 py-3">
        <span
          className={cn(
            "inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
            STATUS_STYLES[status],
          )}
        >
          {status}
        </span>
      </td>

      {/* Actions */}
      <td className="px-4 py-3 text-right">
        {status === "pending" && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Action
                <ChevronDown className="h-3 w-3" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="border-[var(--surface-5)] bg-[var(--surface-2)]"
            >
              <DropdownMenuItem
                className="gap-2 text-xs text-[var(--text-secondary)]"
                onClick={() => onStatusChange("reviewed")}
              >
                <Eye className="h-3.5 w-3.5" />
                Mark reviewed
              </DropdownMenuItem>
              <DropdownMenuItem
                className="gap-2 text-xs text-[var(--green-300)]"
                onClick={() => onStatusChange("actioned")}
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark actioned
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-[var(--surface-5)]" />
              <DropdownMenuItem
                className="gap-2 text-xs text-[var(--text-tertiary)]"
                onClick={() => onStatusChange("dismissed")}
              >
                <X className="h-3.5 w-3.5" />
                Dismiss
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </td>
    </tr>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────

function ReportQueueSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--surface-5)]">
      <div className="border-b border-[var(--surface-5)] bg-[var(--surface-2)] px-4 py-3">
        <Skeleton className="h-3 w-48 bg-[var(--surface-4)]" />
      </div>
      <div className="divide-y divide-[var(--surface-5)] bg-[var(--surface-1)]">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-3.5">
            <Skeleton className="h-4 w-32 bg-[var(--surface-3)]" />
            <Skeleton className="h-4 w-20 bg-[var(--surface-3)]" />
            <Skeleton className="ml-auto h-5 w-16 rounded-full bg-[var(--surface-3)]" />
            <Skeleton className="h-6 w-16 rounded-md bg-[var(--surface-3)]" />
          </div>
        ))}
      </div>
    </div>
  );
}