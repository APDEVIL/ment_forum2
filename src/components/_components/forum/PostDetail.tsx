"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Lock, Pin, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/_components/shared/UserAvatar";
import { CategoryBadge } from "@/components/_components/shared/CategoryBadge";
import { TagBadge } from "@/components/_components/shared/TagBadge";
import { ReactionBar } from "./ReactionBar";
import { CrisisBanner } from "./CrisisBanner";
import { CommentList } from "./CommentList";
import { cn } from "@/utils/cn";
import { formatFullDate, formatRelative } from "@/utils/formatDate";
import { api } from "@/trpc/react";
import { useUser } from "@/providers/SessionProvider";
import type { ReactionType } from "@/lib/constants";

interface PostDetailProps {
  postId: string;
}

export function PostDetail({ postId }: PostDetailProps) {
  const { user } = useUser();

  const { data: post, isPending, isError } = api.post.get.useQuery({ postId });

  if (isPending) return <PostDetailSkeleton />;
  if (isError || !post) return notFound();

  const isOwn = !!user && post.authorId === user.id;
  const hasCrisisFlag =
    post.crisisFlags && (post.crisisFlags as { severity: string }[]).length > 0;
  const crisisSeverity =
    hasCrisisFlag
      ? ((post.crisisFlags as { severity: string }[])[0]?.severity as
          | "low"
          | "medium"
          | "high"
          | "critical")
      : undefined;

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      {/* Back nav */}
      <Button
        variant="ghost"
        size="sm"
        asChild
        className="gap-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] -ml-1"
      >
        <Link href="/forum">
          <ArrowLeft className="h-4 w-4" />
          Back to forum
        </Link>
      </Button>

      {/* Crisis banner — shown above post if flagged */}
      {hasCrisisFlag && (
        <CrisisBanner severity={crisisSeverity} />
      )}

      {/* Post card */}
      <div className="rounded-2xl border border-[var(--surface-5)] bg-[var(--surface-1)] p-6 md:p-8">
        {/* Status badges */}
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <CategoryBadge category={post.category} />
          {post.isPinned && (
            <span className="flex items-center gap-1 rounded-full bg-[color-mix(in_oklch,var(--green-400)_12%,transparent)] px-2.5 py-0.5 text-xs font-medium text-[var(--green-300)]">
              <Pin className="h-3 w-3" />
              Pinned
            </span>
          )}
          {post.isLocked && (
            <span className="flex items-center gap-1 rounded-full bg-[var(--surface-3)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-tertiary)]">
              <Lock className="h-3 w-3" />
              Locked
            </span>
          )}
          {post.isAnonymous && (
            <span className="anon-badge">Anonymous</span>
          )}
        </div>

        {/* Title */}
        <h1 className="mb-5 font-[var(--font-serif)] text-2xl font-light leading-snug text-[var(--text-primary)] md:text-3xl">
          {post.title}
        </h1>

        {/* Author + date */}
        <div className="mb-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <UserAvatar
              name={post.isAnonymous ? null : (post.author?.name ?? null)}
              avatarUrl={post.isAnonymous ? null : (post.author?.avatarUrl ?? null)}
              size="md"
              isAnonymous={post.isAnonymous}
              role={post.author?.role}
            />
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {post.isAnonymous ? "Anonymous" : (post.author?.name ?? "Member")}
              </p>
              <p
                className="text-xs text-[var(--text-tertiary)]"
                title={formatFullDate(post.createdAt)}
              >
                {formatRelative(post.createdAt)}
                {post.updatedAt !== post.createdAt && " · edited"}
              </p>
            </div>
          </div>

          {isOwn && !post.isLocked && (
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="gap-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <Link href={`/forum/${postId}/edit`}>
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </Link>
            </Button>
          )}
        </div>

        {/* Content */}
        <div className="prose-forum mb-6 whitespace-pre-wrap">
          {post.content}
        </div>

        {/* Tags */}
        {post.tags.length > 0 && (
          <div className="mb-6 flex flex-wrap gap-1.5">
            {post.tags.map((tag) => (
              <TagBadge key={tag.id} tag={tag} />
            ))}
          </div>
        )}

        <Separator className="mb-5 bg-[var(--surface-5)]" />

        {/* Reactions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ReactionBar
            postId={postId}
            initialCounts={
              (post.reactionCounts as { type: ReactionType; count: number }[]) ?? []
            }
            initialMyReactions={(post.myReactions as ReactionType[]) ?? []}
          />
        </div>
      </div>

      {/* Comments section */}
      <section id="comments" className="scroll-mt-20">
        <CommentList postId={postId} isLocked={post.isLocked} />
      </section>
    </article>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────

function PostDetailSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Skeleton className="h-8 w-28 bg-[var(--surface-3)]" />
      <div className="rounded-2xl border border-[var(--surface-5)] bg-[var(--surface-1)] p-8 space-y-5">
        <div className="flex gap-2">
          <Skeleton className="h-6 w-20 rounded-full bg-[var(--surface-3)]" />
        </div>
        <Skeleton className="h-9 w-3/4 bg-[var(--surface-3)]" />
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-10 rounded-full bg-[var(--surface-3)]" />
          <div className="space-y-1.5">
            <Skeleton className="h-3.5 w-28 bg-[var(--surface-3)]" />
            <Skeleton className="h-3 w-20 bg-[var(--surface-3)]" />
          </div>
        </div>
        <div className="space-y-2.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className={cn("h-4 bg-[var(--surface-3)]", i === 5 ? "w-2/3" : "w-full")} />
          ))}
        </div>
      </div>
    </div>
  );
}