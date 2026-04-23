// ═══════════════════════════════════════════════════════════════════════════════
// FILE: src/app/(app)/profile/[userId]/page.tsx
// ═══════════════════════════════════════════════════════════════════════════════
"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, MessageSquare } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { UserAvatar } from "@/components/_components/shared/UserAvatar";
import { PostCard } from "@/components/_components/forum/PostCard";
import { EmptyState } from "@/components/_components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/utils/cn";
import { ROLE_COLORS, ROLE_LABELS, type PostCategory, type ReactionType, type UserRole } from "@/lib/constants";
import { formatFullDate } from "@/utils/formatDate";
import { api } from "@/trpc/react";

export default function ProfilePage({ params }: { params: { userId: string } }) {
  const { userId } = params;

  const { data: profile, isPending, isError } =
    api.user.getProfile.useQuery({ userId });

  if (isPending) return <ProfileSkeleton />;
  if (isError || !profile) return notFound();

  const role = profile.role as UserRole;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Profile card */}
      <div className="rounded-2xl border border-[var(--surface-5)] bg-[var(--surface-1)] p-6">
        <div className="flex flex-wrap items-start gap-4">
          <UserAvatar
            name={profile.displayName}
            avatarUrl={profile.avatarUrl}
            size="xl"
            role={role}
            showRoleTooltip
          />

          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold text-[var(--text-primary)]">
                {profile.displayName ?? "Member"}
              </h1>
              {role !== "user" && (
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-xs font-medium",
                    ROLE_COLORS[role],
                  )}
                >
                  {ROLE_LABELS[role]}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-xs text-[var(--text-tertiary)]">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              Joined {formatFullDate(profile.joinedAt)}
            </div>

            {profile.bio && (
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {profile.bio}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Public posts — only shown if journeyPublic */}
      {profile.journeyPublic ? (
        <section>
          <div className="mb-3 flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-[var(--text-tertiary)]" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Recent posts</h2>
          </div>
          <p className="text-sm text-[var(--text-tertiary)]">
            Public post history is coming soon.
          </p>
        </section>
      ) : (
        <div className="rounded-xl border border-dashed border-[var(--surface-5)] px-6 py-8 text-center">
          <p className="text-sm text-[var(--text-tertiary)]">
            This member has not made their journey public.
          </p>
        </div>
      )}
    </div>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────

function ProfileSkeleton() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-2xl border border-[var(--surface-5)] bg-[var(--surface-1)] p-6">
        <div className="flex gap-4">
          <Skeleton className="h-20 w-20 shrink-0 rounded-full bg-[var(--surface-3)]" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-6 w-40 bg-[var(--surface-3)]" />
            <Skeleton className="h-3.5 w-32 bg-[var(--surface-3)]" />
            <Skeleton className="h-4 w-full bg-[var(--surface-3)]" />
            <Skeleton className="h-4 w-3/4 bg-[var(--surface-3)]" />
          </div>
        </div>
      </div>
      <Skeleton className="h-24 rounded-xl bg-[var(--surface-3)]" />
    </div>
  );
}