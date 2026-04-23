// ═══════════════════════════════════════════════════════════════════════════════
// FILE: src/app/(app)/dashboard/loading.tsx
// ═══════════════════════════════════════════════════════════════════════════════
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <Skeleton className="h-6 w-32 bg-[var(--surface-3)]" />
        <Skeleton className="h-4 w-56 bg-[var(--surface-3)]" />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-2xl bg-[var(--surface-3)]" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-52 rounded-2xl bg-[var(--surface-3)] lg:col-span-1" />
        <Skeleton className="h-52 rounded-2xl bg-[var(--surface-3)] lg:col-span-2" />
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-20 rounded-2xl bg-[var(--surface-3)]" />
        ))}
      </div>
    </div>
  );
}