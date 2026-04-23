"use client";

import { MessageSquare } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { CommentItem } from "./CommentItem";
import { CommentForm } from "./CommentForm";
import { ErrorState } from "@/components/_components/shared/ErrorState";
import { api } from "@/trpc/react";
import { pluralise } from "@/utils/truncate";

interface CommentListProps {
  postId: string;
  isLocked: boolean;
}

export function CommentList({ postId, isLocked }: CommentListProps) {
  const { data, isPending, isError, refetch } = api.comment.list.useQuery({
    postId,
    limit: 50,
    offset: 0,
  });

  const totalComments =
    data?.items.filter((c) => !c.deletedAt).length ?? 0;

  return (
    <div className="space-y-6">
      {/* Section heading */}
      <div className="flex items-center gap-2">
        <MessageSquare className="h-5 w-5 text-[var(--text-tertiary)]" />
        <h2 className="text-base font-semibold text-[var(--text-primary)]">
          {isPending
            ? "Comments"
            : pluralise(totalComments, "comment")}
        </h2>
      </div>

      {/* Comment form — top of list */}
      {!isLocked && (
        <CommentForm postId={postId} />
      )}

      {isLocked && (
        <div className="rounded-xl border border-[var(--surface-5)] bg-[var(--surface-2)] px-4 py-3 text-sm text-[var(--text-tertiary)]">
          🔒 This post is locked. New comments are not allowed.
        </div>
      )}

      {/* Comment list */}
      {isPending ? (
        <CommentListSkeleton />
      ) : isError ? (
        <ErrorState
          title="Couldn't load comments"
          description="Something went wrong. Try refreshing."
          onRetry={() => refetch()}
        />
      ) : data.items.length === 0 ? (
        <div className="rounded-xl border border-[var(--surface-5)] bg-[var(--surface-1)] px-6 py-10 text-center">
          <MessageSquare className="mx-auto mb-3 h-8 w-8 text-[var(--text-tertiary)]" />
          <p className="text-sm font-medium text-[var(--text-secondary)]">
            No comments yet
          </p>
          <p className="mt-1 text-xs text-[var(--text-tertiary)]">
            Be the first to share your thoughts.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {data.items.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={{
                ...comment,
                postId,
                deletedAt: comment.deletedAt ?? null,
                author: comment.author ?? null,
              }}
              depth={0}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────

function CommentListSkeleton() {
  return (
    <div className="space-y-5">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="flex gap-3">
          <Skeleton className="h-8 w-8 rounded-full bg-[var(--surface-3)] shrink-0" />
          <div className="flex-1 space-y-2.5">
            <div className="flex gap-2">
              <Skeleton className="h-3 w-20 bg-[var(--surface-3)]" />
              <Skeleton className="h-3 w-14 bg-[var(--surface-3)]" />
            </div>
            <Skeleton className="h-3 w-full bg-[var(--surface-3)]" />
            <Skeleton className="h-3 w-4/5 bg-[var(--surface-3)]" />
            <div className="flex gap-2 pt-1">
              <Skeleton className="h-6 w-14 rounded-md bg-[var(--surface-3)]" />
              <Skeleton className="h-6 w-14 rounded-md bg-[var(--surface-3)]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}