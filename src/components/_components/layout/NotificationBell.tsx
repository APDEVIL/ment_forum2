"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, ArrowRight } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/utils/cn";
import { formatRelative } from "@/utils/formatDate";
import { api } from "@/trpc/react";
import { useUser } from "@/providers/SessionProvider";
import { toast } from "sonner";

export function NotificationBell() {
  const { user }     = useUser();
  const [open, setOpen] = useState(false);
  const utils        = api.useUtils();

  const { data: countData } = api.notification.getUnreadCount.useQuery(
    undefined,
    { enabled: !!user, refetchInterval: 30_000 },
  );

  const { data: notifData, isPending } = api.notification.list.useQuery(
    { limit: 8, unreadOnly: false },
    { enabled: !!user && open },
  );

  const { mutate: markAllRead } = api.notification.markAllRead.useMutation({
    onSuccess: async () => {
      await utils.notification.getUnreadCount.invalidate();
      await utils.notification.list.invalidate();
      toast.success("All notifications marked as read.");
    },
  });

  const { mutate: markRead } = api.notification.markRead.useMutation({
    onSuccess: async () => {
      await utils.notification.getUnreadCount.invalidate();
      await utils.notification.list.invalidate();
    },
  });

  if (!user) return null;

  const unread = countData?.count ?? 0;
  const notifications = notifData?.items ?? [];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          aria-label={`Notifications${unread > 0 ? ` — ${unread} unread` : ""}`}
          className="relative flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-3)] hover:text-[var(--text-primary)]"
        >
          <Bell className="h-4.5 w-4.5" aria-hidden="true" />
          {unread > 0 && (
            <span
              className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--green-400)] px-1 text-[10px] font-bold text-[var(--text-inverse)]"
              aria-hidden="true"
            >
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        className="w-80 border-[var(--surface-5)] bg-[var(--surface-2)] p-0 shadow-xl"
        sideOffset={8}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3">
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            Notifications
          </p>
          {unread > 0 && (
            <button
              onClick={() => markAllRead()}
              className="flex items-center gap-1 text-xs text-[var(--green-400)] hover:text-[var(--green-300)] transition-colors"
              aria-label="Mark all notifications as read"
            >
              <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Mark all read
            </button>
          )}
        </div>

        <Separator className="bg-[var(--surface-5)]" />

        {/* List */}
        <ScrollArea className="max-h-80">
          {isPending ? (
            <div className="space-y-1 p-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex gap-3 rounded-lg p-2">
                  <Skeleton className="h-8 w-8 shrink-0 rounded-full bg-[var(--surface-3)]" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3 w-full bg-[var(--surface-3)]" />
                    <Skeleton className="h-2.5 w-20 bg-[var(--surface-3)]" />
                  </div>
                </div>
              ))}
            </div>
          ) : notifications.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <Bell className="mx-auto mb-2 h-6 w-6 text-[var(--text-tertiary)]" aria-hidden="true" />
              <p className="text-sm text-[var(--text-tertiary)]">All caught up!</p>
            </div>
          ) : (
            <ul className="p-2">
              {notifications.map((n) => (
                <li key={n.id}>
                  <button
                    onClick={() => {
                      if (!n.isRead) markRead({ notificationId: n.id });
                      setOpen(false);
                    }}
                    className={cn(
                      "w-full rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-[var(--surface-3)]",
                      !n.isRead && "bg-[color-mix(in_oklch,var(--green-400)_6%,transparent)]",
                    )}
                  >
                    <div className="flex items-start gap-2.5">
                      {/* Unread dot */}
                      {!n.isRead && (
                        <span
                          className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[var(--green-400)]"
                          aria-hidden="true"
                        />
                      )}
                      <div className={cn("flex-1 space-y-0.5", n.isRead && "ml-4")}>
                        <p className="text-xs leading-relaxed text-[var(--text-primary)] line-clamp-2">
                          {n.message}
                        </p>
                        <p className="text-[10px] text-[var(--text-tertiary)]">
                          {formatRelative(n.createdAt)}
                        </p>
                      </div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </ScrollArea>

        <Separator className="bg-[var(--surface-5)]" />

        {/* Footer */}
        <div className="p-2">
          <Link
            href="/notifications"
            onClick={() => setOpen(false)}
            className="flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-3)] hover:text-[var(--text-primary)]"
          >
            View all notifications
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}