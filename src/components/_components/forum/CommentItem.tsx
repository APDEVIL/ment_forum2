"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  Trash2,
  ChevronDown,
  ChevronUp,
  Flag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/_components/shared/UserAvatar";
import { CommentForm } from "./CommentForm";
import { cn } from "@/utils/cn";
import { formatRelative } from "@/utils/formatDate";
import { pluralise } from "@/utils/truncate";
import { api } from "@/trpc/react";
import { useUser, useIsMod } from "@/providers/SessionProvider";

export interface CommentData {
  id: string;
  postId: string;
  authorId: string | null;
  content: string;
  isAnonymous: boolean;
  deletedAt: Date | string | null;
  createdAt: Date | string;
  voteScore: number;
  replyCount: number;
  myVote: number;
  author?: {
    userId: string;
    displayName: string | null;
    avatarUrl: string | null;
    role: string;
  } | null;
}

interface CommentItemProps {
  comment: CommentData;
  /** Depth for visual indentation — max 2 levels shown. */
  depth?: number;
}

export function CommentItem({ comment, depth = 0 }: CommentItemProps) {
  const { user } = useUser();
  const isMod = useIsMod();
  const utils = api.useUtils();

  const [showReplyForm, setShowReplyForm] = useState(false);
  const [showReplies, setShowReplies] = useState(false);
  const [myVote, setMyVote] = useState(comment.myVote);
  const [voteScore, setVoteScore] = useState(comment.voteScore);

  // Replies query — only runs when user expands
  const { data: replies, isPending: repliesLoading } =
    api.comment.getReplies.useQuery(
      { commentId: comment.id },
      { enabled: showReplies },
    );

  const { mutate: vote } = api.comment.vote.useMutation({
    onMutate: ({ value }) => {
      const prev = myVote;
      const removing = prev === value;
      setMyVote(removing ? 0 : value);
      setVoteScore((s) => s + (removing ? -value : value - prev));
    },
    onError: (_, { value }) => {
      const removing = myVote === value;
      setMyVote(removing ? value : 0);
      setVoteScore((s) => s - (removing ? -value : value - myVote));
      toast.error("Couldn't save vote.");
    },
  });

  const { mutate: deleteComment } = api.comment.delete.useMutation({
    onSuccess: async () => {
      toast.success("Comment removed.");
      await utils.comment.list.invalidate({ postId: comment.postId });
    },
    onError: () => toast.error("Couldn't delete comment."),
  });

  const isOwn = !!user && comment.authorId === user.id;
  const isDeleted = !!comment.deletedAt;
  const canDelete = isOwn || isMod;

  const handleVote = (value: 1 | -1) => {
    if (!user) { toast.error("Sign in to vote."); return; }
    vote({ commentId: comment.id, value });
  };

  return (
    <div className={cn("flex gap-3", depth > 0 && "ml-8 border-l border-[var(--surface-5)] pl-4")}>
      {/* Avatar */}
      <UserAvatar
        name={comment.isAnonymous ? null : (comment.author?.displayName ?? null)}
        avatarUrl={comment.isAnonymous ? null : (comment.author?.avatarUrl ?? null)}
        size="sm"
        isAnonymous={comment.isAnonymous}
        className="mt-0.5 shrink-0"
      />

      <div className="min-w-0 flex-1 space-y-2">
        {/* Meta */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-[var(--text-primary)]">
            {comment.isAnonymous ? "Anonymous" : (comment.author?.displayName ?? "Member")}
          </span>
          {comment.author?.role && comment.author.role !== "user" && (
            <span className="rounded-full bg-[color-mix(in_oklch,var(--green-400)_15%,transparent)] px-2 py-0.5 text-xs font-medium text-[var(--green-300)]">
              {comment.author.role}
            </span>
          )}
          <span className="text-xs text-[var(--text-tertiary)]">
            {formatRelative(comment.createdAt)}
          </span>
        </div>

        {/* Content */}
        <p
          className={cn(
            "text-sm leading-relaxed",
            isDeleted
              ? "italic text-[var(--text-tertiary)]"
              : "text-[var(--text-primary)]",
          )}
        >
          {comment.content}
        </p>

        {/* Actions row */}
        {!isDeleted && (
          <div className="flex flex-wrap items-center gap-1">
            {/* Vote */}
            <button
              onClick={() => handleVote(1)}
              aria-label="Helpful"
              aria-pressed={myVote === 1}
              className={cn(
                "flex items-center gap-1 rounded-md px-2 py-1 text-xs transition-colors",
                myVote === 1
                  ? "bg-[color-mix(in_oklch,var(--green-400)_15%,transparent)] text-[var(--green-300)]"
                  : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)]",
              )}
            >
              <ThumbsUp className="h-3.5 w-3.5" />
              {voteScore > 0 && <span>{voteScore}</span>}
            </button>

            <button
              onClick={() => handleVote(-1)}
              aria-label="Not helpful"
              aria-pressed={myVote === -1}
              className={cn(
                "flex items-center gap-1 rounded-md px-2 py-1 text-xs transition-colors",
                myVote === -1
                  ? "bg-[color-mix(in_oklch,var(--color-danger)_12%,transparent)] text-[var(--color-danger)]"
                  : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)]",
              )}
            >
              <ThumbsDown className="h-3.5 w-3.5" />
            </button>

            {/* Vote score */}
            {voteScore !== 0 && (
              <span className={cn("text-xs tabular-nums", voteScore < 0 ? "text-[var(--color-danger)]" : "text-[var(--text-tertiary)]")}>
                {voteScore > 0 ? `+${voteScore}` : voteScore}
              </span>
            )}

            <span className="text-[var(--surface-5)]">·</span>

            {/* Reply */}
            {depth < 2 && user && (
              <button
                onClick={() => setShowReplyForm((v) => !v)}
                className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Reply
              </button>
            )}

            {/* Report */}
            {user && !isOwn && (
              <button
                onClick={() =>
                  window.dispatchEvent(
                    new CustomEvent("open-report", {
                      detail: { targetId: comment.id, targetType: "comment" },
                    }),
                  )
                }
                className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
                aria-label="Report comment"
              >
                <Flag className="h-3.5 w-3.5" />
              </button>
            )}

            {/* Delete */}
            {canDelete && (
              <button
                onClick={() => {
                  if (confirm("Delete this comment?")) {
                    deleteComment({ commentId: comment.id });
                  }
                }}
                className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-[var(--text-tertiary)] hover:text-[var(--color-danger)] transition-colors"
                aria-label="Delete comment"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Reply form */}
        {showReplyForm && (
          <CommentForm
            postId={comment.postId}
            parentId={comment.id}
            replyingToName={
              comment.isAnonymous
                ? "Anonymous"
                : (comment.author?.displayName ?? "Member")
            }
            onDone={() => {
              setShowReplyForm(false);
              if (comment.replyCount > 0) setShowReplies(true);
            }}
            className="mt-2"
          />
        )}

        {/* Expand replies */}
        {comment.replyCount > 0 && depth < 2 && (
          <button
            onClick={() => setShowReplies((v) => !v)}
            className="flex items-center gap-1.5 text-xs font-medium text-[var(--green-400)] hover:text-[var(--green-300)] transition-colors"
          >
            {showReplies ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
            {showReplies
              ? "Hide replies"
              : pluralise(comment.replyCount, "reply", "replies")}
          </button>
        )}

        {/* Replies */}
        {showReplies && (
          <div className="mt-3 space-y-4">
            {repliesLoading ? (
              Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="flex gap-3">
                  <Skeleton className="h-7 w-7 rounded-full bg-[var(--surface-3)] shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3 w-24 bg-[var(--surface-3)]" />
                    <Skeleton className="h-3 w-full bg-[var(--surface-3)]" />
                  </div>
                </div>
              ))
            ) : (
              replies?.map((reply) => (
                <CommentItem
                  key={reply.id}
                  comment={{
                    ...reply,
                    postId: comment.postId,
                    replyCount: 0,
                    myVote: 0,
                    deletedAt: reply.deletedAt ?? null,
                  }}
                  depth={depth + 1}
                />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}