// ═══════════════════════════════════════════════════════════════════════════════
// FILE: src/app/(app)/forum/page.tsx
// ═══════════════════════════════════════════════════════════════════════════════
import type { Metadata } from "next";
import { Suspense } from "react";
import { PenSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PostFeed } from "@/components/_components/forum/PostFeed";
import { FilterBar } from "@/components/_components/forum/FilterBar";
import Link from "next/link";

export const metadata: Metadata = { title: "Forum" };

export default function ForumPage() {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold text-[var(--text-primary)]">Forum</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Stories, questions, and support from the community.
          </p>
        </div>
        <Button
          asChild
          className="shrink-0 gap-1.5 bg-[var(--green-400)] text-[var(--text-inverse)] hover:bg-[var(--green-500)]"
        >
          <Link href="/forum/new">
            <PenSquare className="h-4 w-4" aria-hidden="true" />
            New post
          </Link>
        </Button>
      </div>

      <Suspense fallback={<Skeleton className="h-20 w-full rounded-xl bg-[var(--surface-3)]" />}>
        <FilterBar />
      </Suspense>

      <Suspense fallback={<FeedSkeleton />}>
        <PostFeed />
      </Suspense>
    </div>
  );
}

function FeedSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-48 w-full rounded-2xl bg-[var(--surface-3)]" />
      ))}
    </div>
  );
}