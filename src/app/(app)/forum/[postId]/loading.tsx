import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/utils/cn";

export default function PostDetailLoading() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Back button */}
      <Skeleton className="h-8 w-28 bg-[var(--surface-3)]" />

      {/* Post card */}
      <div className="space-y-5 rounded-2xl border border-[var(--surface-5)] bg-[var(--surface-1)] p-8">
        {/* Category badge */}
        <Skeleton className="h-6 w-20 rounded-full bg-[var(--surface-3)]" />

        {/* Title */}
        <Skeleton className="h-9 w-3/4 bg-[var(--surface-3)]" />

        {/* Author */}
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-10 rounded-full bg-[var(--surface-3)]" />
          <div className="space-y-1.5">
            <Skeleton className="h-3.5 w-28 bg-[var(--surface-3)]" />
            <Skeleton className="h-3 w-20 bg-[var(--surface-3)]" />
          </div>
        </div>

        {/* Content lines */}
        <div className="space-y-2.5">
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton
              key={i}
              className={cn("h-4 bg-[var(--surface-3)]", i === 6 ? "w-1/2" : "w-full")}
            />
          ))}
        </div>

        {/* Reaction bar */}
        <div className="flex gap-2 pt-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-16 rounded-full bg-[var(--surface-3)]" />
          ))}
        </div>
      </div>

      {/* Comments section */}
      <div className="space-y-4">
        <Skeleton className="h-5 w-28 bg-[var(--surface-3)]" />
        {/* Comment form placeholder */}
        <Skeleton className="h-24 w-full rounded-xl bg-[var(--surface-3)]" />
        {/* Comment items */}
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex gap-3">
            <Skeleton className="h-8 w-8 shrink-0 rounded-full bg-[var(--surface-3)]" />
            <div className="flex-1 space-y-2">
              <div className="flex gap-2">
                <Skeleton className="h-3 w-20 bg-[var(--surface-3)]" />
                <Skeleton className="h-3 w-14 bg-[var(--surface-3)]" />
              </div>
              <Skeleton className="h-3 w-full bg-[var(--surface-3)]" />
              <Skeleton className="h-3 w-4/5 bg-[var(--surface-3)]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}