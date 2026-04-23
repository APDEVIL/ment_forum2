import { Skeleton } from "@/components/ui/skeleton";

/**
 * Shown by Next.js during RSC streaming for any (app) route.
 * Renders inside the AppShell (sidebar + navbar already visible).
 * Shape intentionally generic — page-specific loaders use page-level loading.tsx.
 */
export default function AppLoading() {
  return (
    <div className="space-y-5">
      {/* Page heading area */}
      <div className="space-y-2">
        <Skeleton className="h-6 w-40 bg-[var(--surface-3)]" />
        <Skeleton className="h-4 w-64 bg-[var(--surface-3)]" />
      </div>

      {/* Content area — two column card grid */}
      <div className="grid gap-3 md:grid-cols-2">
        <Skeleton className="h-40 rounded-2xl bg-[var(--surface-3)]" />
        <Skeleton className="h-40 rounded-2xl bg-[var(--surface-3)]" />
      </div>

      {/* Main card */}
      <Skeleton className="h-64 rounded-2xl bg-[var(--surface-3)]" />

      {/* List items */}
      <div className="flex flex-col gap-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-2xl bg-[var(--surface-3)]" />
        ))}
      </div>
    </div>
  );
}