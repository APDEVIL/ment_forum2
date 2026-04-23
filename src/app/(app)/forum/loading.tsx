import { Skeleton } from "@/components/ui/skeleton";

export default function ForumLoading() {
  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1.5">
          <Skeleton className="h-6 w-20 bg-[var(--surface-3)]" />
          <Skeleton className="h-4 w-60 bg-[var(--surface-3)]" />
        </div>
        <Skeleton className="h-9 w-24 rounded-xl bg-[var(--surface-3)]" />
      </div>

      {/* Filter bar */}
      <div className="space-y-3">
        <div className="flex gap-2">
          <Skeleton className="h-9 w-32 rounded-xl bg-[var(--surface-3)]" />
          <Skeleton className="h-9 w-24 rounded-xl bg-[var(--surface-3)]" />
        </div>
        <div className="flex gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-20 rounded-full bg-[var(--surface-3)]" />
          ))}
        </div>
      </div>

      {/* Post cards */}
      <div className="flex flex-col gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-2xl border border-[var(--surface-5)] bg-[var(--surface-1)] p-5 space-y-4">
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
    </div>
  );
}