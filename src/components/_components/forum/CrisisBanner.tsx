import { AlertTriangle, Phone, ExternalLink } from "lucide-react";
import { cn } from "@/utils/cn";

interface CrisisBannerProps {
  severity?: "low" | "medium" | "high" | "critical";
  className?: string;
}

const CRISIS_RESOURCES = [
  { label: "iCall (India)", number: "9152987821", url: "https://icallhelpline.org" },
  { label: "Vandrevala Foundation", number: "1860-2662-345", url: "https://www.vandrevalafoundation.com" },
  { label: "AASRA", number: "9820466627", url: "http://www.aasra.info" },
] as const;

export function CrisisBanner({ severity = "low", className }: CrisisBannerProps) {
  const isCritical = severity === "critical" || severity === "high";

  return (
    <div
      role="alert"
      className={cn(
        "crisis-banner animate-fade-in",
        isCritical
          ? "border-[color-mix(in_oklch,var(--color-crisis)_50%,transparent)] bg-[color-mix(in_oklch,var(--color-crisis)_8%,var(--surface-1))]"
          : "border-[color-mix(in_oklch,var(--color-warning)_40%,transparent)] bg-[color-mix(in_oklch,var(--color-warning)_6%,var(--surface-1))]",
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
            isCritical
              ? "bg-[color-mix(in_oklch,var(--color-crisis)_18%,transparent)]"
              : "bg-[color-mix(in_oklch,var(--color-warning)_15%,transparent)]",
          )}
        >
          <AlertTriangle
            className={cn(
              "h-4 w-4",
              isCritical
                ? "text-[var(--color-crisis)]"
                : "text-[var(--color-warning)]",
            )}
          />
        </div>

        <div className="flex-1 space-y-1">
          <p
            className={cn(
              "text-sm font-semibold",
              isCritical
                ? "text-[var(--color-crisis)]"
                : "text-[var(--color-warning)]",
            )}
          >
            {isCritical
              ? "If you're in crisis, please reach out for immediate support"
              : "You're not alone — support is available"}
          </p>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Trained counsellors are available 24/7. Everything you share is
            confidential. You matter.
          </p>
        </div>
      </div>

      {/* Resource links */}
      <div className="mt-4 flex flex-wrap gap-2">
        {CRISIS_RESOURCES.map((r) => (
          <a
            key={r.label}
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-2 rounded-lg border border-[var(--surface-5)] bg-[var(--surface-2)] px-3 py-2 text-xs transition-colors hover:border-[var(--surface-4)] hover:bg-[var(--surface-3)]"
          >
            <Phone className="h-3 w-3 shrink-0 text-[var(--green-400)]" />
            <span className="font-medium text-[var(--text-primary)]">{r.label}</span>
            <span className="text-[var(--text-secondary)]">{r.number}</span>
            <ExternalLink className="h-3 w-3 shrink-0 text-[var(--text-tertiary)] transition-colors group-hover:text-[var(--text-secondary)]" />
          </a>
        ))}
      </div>

      {/* Text line */}
      <p className="mt-3 text-xs text-[var(--text-tertiary)]">
        If you believe someone is in immediate danger, please contact local emergency services.
      </p>
    </div>
  );
}