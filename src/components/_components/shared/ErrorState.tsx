"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";

interface ErrorStateProps {
  title?:       string;
  description?: string;
  onRetry?:     () => void;
  /** Compact variant — for inline section errors. */
  compact?:     boolean;
  className?:   string;
}

export function ErrorState({
  title       = "Something went wrong",
  description = "An unexpected error occurred. Try again or refresh the page.",
  onRetry,
  compact     = false,
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-[color-mix(in_oklch,var(--color-danger)_25%,transparent)] bg-[color-mix(in_oklch,var(--color-danger)_5%,var(--surface-1))] text-center",
        compact ? "px-6 py-10" : "px-8 py-16",
        className,
      )}
      role="alert"
      aria-live="assertive"
    >
      {/* Icon */}
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[color-mix(in_oklch,var(--color-danger)_12%,transparent)]">
        <AlertTriangle
          className="h-7 w-7 text-[var(--color-danger)]"
          aria-hidden="true"
        />
      </div>

      {/* Text */}
      <h3 className="text-sm font-semibold text-[var(--text-primary)]">
        {title}
      </h3>
      {description && (
        <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-[var(--text-secondary)]">
          {description}
        </p>
      )}

      {/* Retry */}
      {onRetry && (
        <Button
          size="sm"
          variant="outline"
          onClick={onRetry}
          className="mt-5 gap-2 border-[var(--surface-5)] bg-[var(--surface-2)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Try again
        </Button>
      )}
    </div>
  );
}