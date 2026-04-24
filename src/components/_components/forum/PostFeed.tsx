"use client";

import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { api } from "@/trpc/react";
import { PostCard } from "./PostCard";
import { EmptyState } from "@/components/_components/shared/EmptyState";
import { ErrorState } from "@/components/_components/shared/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import type { PostCategory } from "@/lib/constants";

export function PostFeed() {
  const params = useSearchParams();
  const category = params.get("category") as PostCategory | null;
  const tagId = params.get("tagId") ?? undefined;
  // FIXED: Changed "new" to "latest" to match the tRPC backend schema
  const sortBy = (params.get("sortBy") ?? "latest") as "latest" | "top";
  const search = params.get("search") ?? undefined;

  const {
    data,
    isPending,
    isError,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = api.post.list.useInfiniteQuery(
    {
      limit: 20,
      category: category ?? undefined,
      tagId,
      sortBy,
      search,
    },
    {
      getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    },
  );

  const sentinelRef = useInfiniteScroll({
    onLoadMore: fetchNextPage,
    hasNextPage: !!hasNextPage,
    isFetchingNextPage,
  });

  if (isPending) return <PostFeedSkeleton />;

  if (isError) {
    return (
      <ErrorState
        title="Couldn't load posts"
        description="Something went wrong fetching the feed. Try again."
        onRetry={() => refetch()}
      />
    );
  }

  const posts = data.pages.flatMap((p) => p.items);

  if (posts.length === 0) {
    return (
      <EmptyState
        icon="MessageSquare"
        title={search ? `No posts matching "${search}"` : "No posts yet"}
        description={
          search
            ? "Try a different search term or browse all categories."
            : "Be the first to share something with the community."
        }
        action={{ label: "Create a post", href: "/forum/new" }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={{
            ...post,
            reactionCounts: [],
            myReactions: [],
            isBookmarked: false,
            author: null,
          }}
        />
      ))}

      {/* Infinite scroll sentinel */}
      <div ref={sentinelRef} />

      {isFetchingNextPage && (
        <div className="flex justify-center py-6">
          <Loader2 className="h-5 w-5 animate-spin text-[var(--text-tertiary)]" />
        </div>
      )}

      {!hasNextPage && posts.length > 0 && (
        <p className="py-6 text-center text-sm text-[var(--text-tertiary)]">
          You've reached the end of the feed.
        </p>
      )}
    </div>
  );
}

// ── Loading skeleton ──────────────────────────────────────────────────────────

function PostFeedSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col gap-4 rounded-2xl border border-[var(--surface-5)] bg-[var(--surface-1)] p-5"
        >
          <div className="flex items-center gap-2.5">
            <Skeleton className="h-8 w-8 rounded-full bg-[var(--surface-3)]" />
            <div className="space-y-1.5">
              <Skeleton className="h-3 w-24 bg-[var(--surface-3)]" />
              <Skeleton className="h-2.5 w-16 bg-[var(--surface-3)]" />
            </div>
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-3/4 bg-[var(--surface-3)]" />
            <Skeleton className="h-3 w-full bg-[var(--surface-3)]" />
            <Skeleton className="h-3 w-5/6 bg-[var(--surface-3)]" />
          </div>
          <div className="flex gap-1.5">
            <Skeleton className="h-7 w-20 rounded-full bg-[var(--surface-3)]" />
            <Skeleton className="h-7 w-16 rounded-full bg-[var(--surface-3)]" />
          </div>
        </div>
      ))}
    </div>
  );
}