import { Skeleton } from "@/components/ui/skeleton";

export default function ProfileLoading() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Profile card */}
      <div className="rounded-2xl border border-[var(--surface-5)] bg-[var(--surface-1)] p-6">
        <div className="flex gap-4">
          <Skeleton className="h-20 w-20 shrink-0 rounded-full bg-[var(--surface-3)]" />
          <div className="flex-1 space-y-3 pt-1">
            <div className="flex items-center gap-2">
              <Skeleton className="h-6 w-40 bg-[var(--surface-3)]" />
              <Skeleton className="h-5 w-20 rounded-full bg-[var(--surface-3)]" />
            </div>
            <Skeleton className="h-3.5 w-32 bg-[var(--surface-3)]" />
            <Skeleton className="h-4 w-full bg-[var(--surface-3)]" />
            <Skeleton className="h-4 w-3/4 bg-[var(--surface-3)]" />
          </div>
        </div>
      </div>

      {/* Posts section */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-4 rounded bg-[var(--surface-3)]" />
          <Skeleton className="h-5 w-28 bg-[var(--surface-3)]" />
        </div>
        {Array.from({ length: 2 }).map((_, i) => (
          <Skeleton key={i} className="h-36 rounded-2xl bg-[var(--surface-3)]" />
        ))}
      </div>
    </div>
  );
}