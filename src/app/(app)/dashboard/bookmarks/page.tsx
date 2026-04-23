"use client";

import { api } from "@/trpc/react";
import { PostCard } from "@/components/_components/forum/PostCard";
import { EmptyState } from "@/components/_components/shared/EmptyState";
import { InfiniteScrollTrigger } from "@/components/_components/shared/InfiniteScrollTrigger";
import { Skeleton } from "@/components/ui/skeleton";
import type { PostCategory, ReactionType } from "@/lib/constants";

export default function BookmarksPage() {
  const {
    data,
    isPending,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = api.reaction.listBookmarks.useInfiniteQuery(
    { limit: 20 },
    { getNextPageParam: (p) => p.nextCursor ?? undefined },
  );

  const bookmarks = data?.pages.flatMap((p) => p.items) ?? [];

  if (isPending) {
    return (
      <div className="space-y-5">
        <div className="space-y-1.5">
          <Skeleton className="h-6 w-28 bg-[var(--surface-3)]" />
          <Skeleton className="h-4 w-48 bg-[var(--surface-3)]" />
        </div>
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-44 rounded-2xl bg-[var(--surface-3)]" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-semibold text-[var(--text-primary)]">Bookmarks</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Posts you've saved to read later.
        </p>
      </div>

      {bookmarks.length === 0 ? (
        <EmptyState
          icon="Bookmark"
          title="No bookmarks yet"
          description="Tap the bookmark icon on any post to save it here."
          action={{ label: "Browse the forum", href: "/forum" }}
        />
      ) : (
        <>
          <div className="flex flex-col gap-3">
            {bookmarks.map(({ post }) => (
              <PostCard
                key={post.id}
                post={{
                  ...post,
                  category:       post.category as PostCategory,
                  reactionCount:  0,
                  commentCount:   0,
                  reactionCounts: [],
                  myReactions:    [] as ReactionType[],
                  isBookmarked:   true,
                }}
                compact
              />
            ))}
          </div>
          <InfiniteScrollTrigger
            onLoadMore={fetchNextPage}
            hasNextPage={!!hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            endMessage="All bookmarks loaded."
          />
        </>
      )}
    </div>
  );
}