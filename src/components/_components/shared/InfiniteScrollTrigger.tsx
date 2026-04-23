"use client";

import { Loader2 } from "lucide-react";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { cn } from "@/utils/cn";

interface InfiniteScrollTriggerProps {
  onLoadMore:          () => void;
  hasNextPage:         boolean;
  isFetchingNextPage:  boolean;
  /** Show a spinner while fetching the next page. Default true. */
  showSpinner?:        boolean;
  /** Message shown when there are no more pages. */
  endMessage?:         string;
  className?:          string;
}

/**
 * Drop-in sentinel wrapper for infinite scroll feeds.
 * Place at the bottom of any list that uses useInfiniteQuery.
 *
 * Wraps useInfiniteScroll so pages don't need to call the hook directly —
 * they just render this component and it self-manages the observer.
 *
 * @example
 * <div className="flex flex-col gap-3">
 *   {posts.map(post => <PostCard key={post.id} post={post} />)}
 *   <InfiniteScrollTrigger
 *     onLoadMore={fetchNextPage}
 *     hasNextPage={!!hasNextPage}
 *     isFetchingNextPage={isFetchingNextPage}
 *     endMessage="You've seen everything."
 *   />
 * </div>
 */
export function InfiniteScrollTrigger({
  onLoadMore,
  hasNextPage,
  isFetchingNextPage,
  showSpinner = true,
  endMessage  = "You've reached the end.",
  className,
}: InfiniteScrollTriggerProps) {
  const sentinelRef = useInfiniteScroll({
    onLoadMore,
    hasNextPage,
    isFetchingNextPage,
    rootMargin: "200px",
  });

  return (
    <div
      ref={sentinelRef}
      className={cn("flex items-center justify-center py-6", className)}
      aria-live="polite"
      aria-label={isFetchingNextPage ? "Loading more" : undefined}
    >
      {isFetchingNextPage && showSpinner && (
        <Loader2
          className="h-5 w-5 animate-spin text-[var(--text-tertiary)]"
          aria-hidden="true"
        />
      )}

      {!hasNextPage && !isFetchingNextPage && (
        <p className="text-sm text-[var(--text-tertiary)]">{endMessage}</p>
      )}
    </div>
  );
}