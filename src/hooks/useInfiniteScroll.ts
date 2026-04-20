"use client";

import { useEffect, useRef } from "react";

interface UseInfiniteScrollOptions {
  /** Called when the sentinel element enters the viewport. */
  onLoadMore: () => void;
  /** Whether there is a next page to load. */
  hasNextPage: boolean;
  /** Whether a fetch is already in progress — prevents double-fires. */
  isFetchingNextPage: boolean;
  /**
   * Intersection threshold — how much of the sentinel must be visible
   * before onLoadMore fires. Default 0 = as soon as any pixel is visible.
   */
  threshold?: number;
  /**
   * rootMargin — expands the viewport boundary so loading starts slightly
   * before the user hits the very bottom. Default "200px" = load 200px early.
   */
  rootMargin?: string;
}

/**
 * Attaches an IntersectionObserver to the returned `sentinelRef`.
 * Place a <div ref={sentinelRef} /> at the bottom of your list.
 *
 * Works with TanStack Query's useInfiniteQuery:
 *
 * @example
 * const { data, hasNextPage, isFetchingNextPage, fetchNextPage } =
 *   api.post.list.useInfiniteQuery({ limit: 20 }, {
 *     getNextPageParam: (last) => last.nextCursor,
 *   });
 *
 * const sentinelRef = useInfiniteScroll({
 *   onLoadMore: fetchNextPage,
 *   hasNextPage: !!hasNextPage,
 *   isFetchingNextPage,
 * });
 *
 * return (
 *   <>
 *     {data?.pages.flatMap(p => p.items).map(post => <PostCard key={post.id} post={post} />)}
 *     <div ref={sentinelRef} />
 *   </>
 * );
 */
export function useInfiniteScroll({
  onLoadMore,
  hasNextPage,
  isFetchingNextPage,
  threshold = 0,
  rootMargin = "200px",
}: UseInfiniteScrollOptions) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (first?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          onLoadMore();
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [onLoadMore, hasNextPage, isFetchingNextPage, threshold, rootMargin]);

  return sentinelRef;
}