// ─── app/(app)/error.tsx ──────────────────────────────────────────────────────
"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/_components/shared/ErrorState";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => { console.error(error); }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <ErrorState
        title="Something went wrong"
        description="An error occurred loading this page."
        onRetry={reset}
        className="max-w-md"
      />
    </div>
  );
}