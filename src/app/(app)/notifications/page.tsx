"use client";

import { toast } from "sonner";
import { CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/_components/shared/EmptyState";
import { InfiniteScrollTrigger } from "@/components/_components/shared/InfiniteScrollTrigger";
import { cn } from "@/utils/cn";
import { formatRelative } from "@/utils/formatDate";
import { api } from "@/trpc/react";

export default function NotificationsPage() {
  const utils = api.useUtils();

  const {
    data,
    isPending,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = api.notification.list.useInfiniteQuery(
    { limit: 30, unreadOnly: false },
    { getNextPageParam: (p) => p.nextCursor ?? undefined },
  );

  const { mutate: markAllRead, isPending: markingAll } =
    api.notification.markAllRead.useMutation({
      onSuccess: async () => {
        toast.success("All notifications marked as read.");
        await utils.notification.list.invalidate();
        await utils.notification.getUnreadCount.invalidate();
      },
    });

  const { mutate: markRead } = api.notification.markRead.useMutation({
    onSuccess: async () => {
      await utils.notification.list.invalidate();
      await utils.notification.getUnreadCount.invalidate();
    },
  });

  const notifications = data?.pages.flatMap((p) => p.items) ?? [];
  const hasUnread     = notifications.some((n) => !n.isRead);

  if (isPending) {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-36 bg-[var(--surface-3)]" />
          <Skeleton className="h-8 w-28 rounded-lg bg-[var(--surface-3)]" />
        </div>
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-16 rounded-xl bg-[var(--surface-3)]" />
        ))}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-[var(--text-primary)]">Notifications</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Your recent alerts and updates.
          </p>
        </div>
        {hasUnread && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => markAllRead()}
            disabled={markingAll}
            className="gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Mark all read
          </Button>
        )}
      </div>

      {/* List */}
      {notifications.length === 0 ? (
        <EmptyState
          icon="Bell"
          title="All caught up!"
          description="No notifications to show."
          compact
        />
      ) : (
        <>
          <div className="space-y-2">
            {notifications.map((n) => (
              <button
                key={n.id}
                onClick={() => { if (!n.isRead) markRead({ notificationId: n.id }); }}
                className={cn(
                  "w-full rounded-xl border border-[var(--surface-5)] px-4 py-3.5 text-left transition-colors hover:bg-[var(--surface-2)]",
                  !n.isRead
                    ? "border-[color-mix(in_oklch,var(--green-400)_20%,transparent)] bg-[color-mix(in_oklch,var(--green-400)_4%,var(--surface-1))]"
                    : "bg-[var(--surface-1)]",
                )}
              >
                <div className="flex items-start gap-3">
                  {/* Unread dot */}
                  <span
                    className={cn(
                      "mt-1.5 h-2 w-2 shrink-0 rounded-full transition-colors",
                      !n.isRead ? "bg-[var(--green-400)]" : "bg-transparent",
                    )}
                    aria-hidden="true"
                  />
                  <div className="flex-1 space-y-0.5">
                    <p className="text-sm leading-relaxed text-[var(--text-primary)]">
                      {n.message}
                    </p>
                    <p className="text-xs text-[var(--text-tertiary)]">
                      {formatRelative(n.createdAt)}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          <InfiniteScrollTrigger
            onLoadMore={fetchNextPage}
            hasNextPage={!!hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            endMessage="You're all caught up."
          />
        </>
      )}
    </div>
  );
}