// ─── app/not-found.tsx ────────────────────────────────────────────────────────
// Copy into src/app/not-found.tsx

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[var(--surface-0)] px-6 text-center">
      <p className="text-7xl font-bold tabular-nums text-[var(--surface-4)]">404</p>
      <div className="space-y-2">
        <h1 className="text-xl font-semibold text-[var(--text-primary)]">Page not found</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          The page you're looking for doesn't exist or has been moved.
        </p>
      </div>
      <Button asChild className="bg-[var(--green-400)] text-[var(--text-inverse)] hover:bg-[var(--green-500)]">
        <Link href="/forum">Go to forum</Link>
      </Button>
    </div>
  );
}