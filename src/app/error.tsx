"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[var(--surface-0)] px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[color-mix(in_oklch,var(--color-danger)_12%,transparent)]">
        <span className="text-2xl" aria-hidden="true">⚠</span>
      </div>
      <div className="space-y-2">
        <h1 className="text-xl font-semibold text-[var(--text-primary)]">Something went wrong</h1>
        <p className="max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
          An unexpected error occurred. Try again — if the problem persists,
          please refresh the page.
        </p>
        {error.digest && (
          <p className="font-mono text-xs text-[var(--text-tertiary)]">
            Error ID: {error.digest}
          </p>
        )}
      </div>
      <Button
        onClick={reset}
        className="bg-[var(--green-400)] text-[var(--text-inverse)] hover:bg-[var(--green-500)]"
      >
        Try again
      </Button>
    </div>
  );
}