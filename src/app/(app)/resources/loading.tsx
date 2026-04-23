import { Skeleton } from "@/components/ui/skeleton";

export default function ResourcesLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <Skeleton className="h-6 w-28 bg-[var(--surface-3)]" />
        <Skeleton className="h-4 w-72 bg-[var(--surface-3)]" />
      </div>

      {/* Crisis banner placeholder */}
      <Skeleton className="h-28 rounded-2xl bg-[var(--surface-3)]" />

      {/* Category pills */}
      <div className="flex gap-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-8 w-20 rounded-full bg-[var(--surface-3)]" />
        ))}
      </div>

      {/* Resource cards */}
      <div className="grid gap-3 md:grid-cols-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex gap-4 rounded-2xl border border-[var(--surface-5)] bg-[var(--surface-1)] p-5">
            <Skeleton className="h-10 w-10 shrink-0 rounded-xl bg-[var(--surface-3)]" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-36 bg-[var(--surface-3)]" />
              <Skeleton className="h-3 w-full bg-[var(--surface-3)]" />
              <Skeleton className="h-3 w-2/3 bg-[var(--surface-3)]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}