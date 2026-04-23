import { icons } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/utils/cn";

interface StatsCardProps {
  label:       string;
  value:       string | number;
  /** Lucide icon name string. */
  icon:        string;
  /** Subtle description shown below the value. */
  description?: string;
  /** Accent color applied to the icon background. Default = green. */
  accent?:     "green" | "amber" | "blue" | "danger";
  isPending?:  boolean;
  className?:  string;
}

const ACCENT = {
  green:  { bg: "bg-[color-mix(in_oklch,var(--green-400)_15%,transparent)]",      icon: "text-[var(--green-300)]"       },
  amber:  { bg: "bg-[color-mix(in_oklch,var(--color-warning)_15%,transparent)]",  icon: "text-[var(--color-warning)]"   },
  blue:   { bg: "bg-[color-mix(in_oklch,var(--color-info)_15%,transparent)]",     icon: "text-[var(--color-info)]"      },
  danger: { bg: "bg-[color-mix(in_oklch,var(--color-danger)_12%,transparent)]",   icon: "text-[var(--color-danger)]"    },
} as const;

export function StatsCard({
  label,
  value,
  icon,
  description,
  accent = "green",
  isPending = false,
  className,
}: StatsCardProps) {
  const Icon   = icons[icon as keyof typeof icons];
  const colors = ACCENT[accent];

  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-2xl border border-[var(--surface-5)] bg-[var(--surface-1)] p-5",
        className,
      )}
    >
      {/* Icon */}
      <div
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-xl",
          colors.bg,
        )}
      >
        {Icon && (
          <Icon className={cn("h-5 w-5", colors.icon)} aria-hidden="true" />
        )}
      </div>

      {/* Value */}
      {isPending ? (
        <div className="space-y-2">
          <Skeleton className="h-8 w-20 bg-[var(--surface-3)]" />
          <Skeleton className="h-3.5 w-28 bg-[var(--surface-3)]" />
        </div>
      ) : (
        <div>
          <p className="text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
            {value}
          </p>
          <p className="mt-0.5 text-sm text-[var(--text-secondary)]">{label}</p>
          {description && (
            <p className="mt-1 text-xs text-[var(--text-tertiary)]">{description}</p>
          )}
        </div>
      )}
    </div>
  );
}