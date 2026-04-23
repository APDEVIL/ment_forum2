import Link from "next/link";
import {
  MessageSquare,
  Bookmark,
  BookmarkCheck,
  MoreHorizontal,
  Trash2,
  Flag,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { CategoryBadge } from "@/components/_components/shared/CategoryBadge";
import { TagBadge } from "@/components/_components/shared/TagBadge";
import { UserAvatar } from "@/components/_components/shared/UserAvatar";
import { ReactionBar } from "./ReactionBar";
import { cn } from "@/utils/cn";
import { formatRelative } from "@/utils/formatDate";
import { postPreview, pluralise } from "@/utils/truncate";
import type { PostCategory, ReactionType } from "@/lib/constants";
import { api } from "@/trpc/react";
import { useUser } from "@/providers/SessionProvider";
import { toast } from "sonner";
import { useState } from "react";

export interface PostCardData {
  id: string;
  title: string;
  content: string;
  category: PostCategory;
  isAnonymous: boolean;
  isPinned: boolean;
  isLocked: boolean;
  authorId: string | null;
  createdAt: Date | string;
  reactionCount: number;
  commentCount: number;
  tags: { id: string; name: string; color: string }[];
  reactionCounts?: { type: ReactionType; count: number }[];
  myReactions?: ReactionType[];
  isBookmarked?: boolean;
  author?: {
    name: string | null;
    avatarUrl: string | null;
    role?: string;
  } | null;
}

interface PostCardProps {
  post: PostCardData;
  /** Hides the reaction bar — used in compact list views. */
  compact?: boolean;
  className?: string;
}

export function PostCard({ post, compact = false, className }: PostCardProps) {
  const { user } = useUser();
  const [bookmarked, setBookmarked] = useState(post.isBookmarked ?? false);

  const { mutate: toggleBookmark } = api.reaction.toggleBookmark.useMutation({
    onMutate: () => setBookmarked((b) => !b),
    onError: () => {
      setBookmarked((b) => !b);
      toast.error("Couldn't update bookmark.");
    },
    onSuccess: ({ bookmarked: b }) => {
      toast.success(b ? "Post saved to bookmarks" : "Removed from bookmarks");
    },
  });

  const utils = api.useUtils();
  const { mutate: deletePost } = api.post.delete.useMutation({
    onSuccess: async () => {
      toast.success("Post deleted.");
      await utils.post.list.invalidate();
    },
    onError: () => toast.error("Couldn't delete post."),
  });

  const isOwn = !!user && post.authorId === user.id;

  return (
    <article
      className={cn(
        "group relative flex flex-col gap-4 rounded-2xl border border-[var(--surface-5)] bg-[var(--surface-1)] p-5 transition-colors hover:border-[var(--surface-4)] hover:bg-[var(--surface-2)]",
        post.isPinned &&
          "border-[color-mix(in_oklch,var(--green-400)_30%,transparent)]",
        className,
      )}
    >
      {/* Pinned indicator */}
      {post.isPinned && (
        <div className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-[color-mix(in_oklch,var(--green-400)_12%,transparent)] px-2 py-0.5 text-xs font-medium text-[var(--green-300)]">
          Pinned
        </div>
      )}

      {/* Top row: avatar + meta + menu */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <UserAvatar
            name={post.isAnonymous ? null : (post.author?.name ?? null)}
            avatarUrl={post.isAnonymous ? null : (post.author?.avatarUrl ?? null)}
            size="sm"
            isAnonymous={post.isAnonymous}
          />
          <div className="flex flex-col">
            <span className="text-sm font-medium text-[var(--text-primary)]">
              {post.isAnonymous ? "Anonymous" : (post.author?.name ?? "Member")}
            </span>
            <span className="text-xs text-[var(--text-tertiary)]">
              {formatRelative(post.createdAt)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <CategoryBadge category={post.category} />

          {/* Overflow menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 opacity-0 transition-opacity group-hover:opacity-100 text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                aria-label="Post options"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="border-[var(--surface-5)] bg-[var(--surface-2)]"
            >
              {user && (
                <DropdownMenuItem
                  onClick={() => toggleBookmark({ postId: post.id })}
                  className="gap-2 text-[var(--text-secondary)]"
                >
                  {bookmarked ? (
                    <BookmarkCheck className="h-4 w-4 text-[var(--green-400)]" />
                  ) : (
                    <Bookmark className="h-4 w-4" />
                  )}
                  {bookmarked ? "Remove bookmark" : "Bookmark"}
                </DropdownMenuItem>
              )}
              {user && !isOwn && (
                <DropdownMenuItem
                  className="gap-2 text-[var(--text-secondary)]"
                  onClick={() => {
                    // Report dialog is handled at page level via URL state
                    window.dispatchEvent(
                      new CustomEvent("open-report", {
                        detail: { targetId: post.id, targetType: "post" },
                      }),
                    );
                  }}
                >
                  <Flag className="h-4 w-4" />
                  Report
                </DropdownMenuItem>
              )}
              {isOwn && (
                <>
                  <DropdownMenuSeparator className="bg-[var(--surface-5)]" />
                  <DropdownMenuItem
                    className="gap-2 text-[var(--color-danger)] focus:text-[var(--color-danger)]"
                    onClick={() => {
                      if (confirm("Delete this post?")) {
                        deletePost({ postId: post.id });
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete post
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Title + preview — links to detail */}
      <Link href={`/forum/${post.id}`} className="group/link block space-y-1.5">
        <h2 className="text-base font-semibold leading-snug text-[var(--text-primary)] transition-colors group-hover/link:text-[var(--green-300)] line-clamp-2">
          {post.title}
        </h2>
        {!compact && (
          <p className="text-sm leading-relaxed text-[var(--text-secondary)] line-clamp-3">
            {postPreview(post.content, 240)}
          </p>
        )}
      </Link>

      {/* Tags */}
      {post.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {post.tags.map((tag) => (
            <TagBadge key={tag.id} tag={tag} />
          ))}
        </div>
      )}

      {/* Bottom row: reactions + comment count + bookmark */}
      <div className="flex items-center justify-between gap-3 pt-1">
        {!compact && post.reactionCounts ? (
          <ReactionBar
            postId={post.id}
            initialCounts={post.reactionCounts}
            initialMyReactions={post.myReactions ?? []}
          />
        ) : (
          <div className="flex items-center gap-1.5 text-sm text-[var(--text-tertiary)]">
            <span>{compactReactionTotal(post.reactionCount)}</span>
            <span className="text-[var(--surface-5)]">·</span>
          </div>
        )}

        <div className="flex items-center gap-3">
          <Link
            href={`/forum/${post.id}#comments`}
            className="flex items-center gap-1.5 text-sm text-[var(--text-tertiary)] transition-colors hover:text-[var(--text-secondary)]"
          >
            <MessageSquare className="h-4 w-4" />
            {pluralise(post.commentCount, "comment")}
          </Link>

          {user && (
            <button
              onClick={() => toggleBookmark({ postId: post.id })}
              aria-label={bookmarked ? "Remove bookmark" : "Bookmark post"}
              className="text-[var(--text-tertiary)] transition-colors hover:text-[var(--text-primary)]"
            >
              {bookmarked ? (
                <BookmarkCheck className="h-4 w-4 text-[var(--green-400)]" />
              ) : (
                <Bookmark className="h-4 w-4" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Locked indicator */}
      {post.isLocked && (
        <div className="flex items-center gap-1.5 rounded-lg border border-[var(--surface-5)] bg-[var(--surface-2)] px-3 py-1.5 text-xs text-[var(--text-tertiary)]">
          <span>🔒</span>
          This post is locked — no new comments.
        </div>
      )}
    </article>
  );
}

function compactReactionTotal(count: number): string {
  if (count === 0) return "No reactions yet";
  return `${count} reaction${count !== 1 ? "s" : ""}`;
}