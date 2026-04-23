import Link from "next/link";
import { icons } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";

interface EmptyStateAction {
  label:  string;
  href?:  string;
  onClick?: () => void;
}

interface EmptyStateProps {
  /** Lucide icon name string — e.g. "MessageSquare", "BookOpen". */
  icon?:        string;
  title:        string;
  description?: string;
  action?:      EmptyStateAction;
  /** Makes the container shorter — for inline empty sections. */
  compact?:     boolean;
  className?:   string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  compact = false,
  className,
}: EmptyStateProps) {
  const Icon = icon ? icons[icon as keyof typeof icons] : null;

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--surface-5)] bg-[var(--surface-1)] text-center",
        compact ? "px-6 py-10" : "px-8 py-16",
        className,
      )}
      role="status"
      aria-label={title}
    >
      {/* Icon */}
      {Icon && (
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--surface-3)]">
          <Icon
            className="h-7 w-7 text-[var(--text-tertiary)]"
            aria-hidden="true"
          />
        </div>
      )}

      {/* Text */}
      <h3 className="text-sm font-semibold text-[var(--text-primary)]">
        {title}
      </h3>
      {description && (
        <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-[var(--text-secondary)]">
          {description}
        </p>
      )}

      {/* CTA */}
      {action && (
        <div className="mt-5">
          {action.href ? (
            <Button
              asChild
              size="sm"
              className="bg-[var(--green-400)] text-[var(--text-inverse)] hover:bg-[var(--green-500)]"
            >
              <Link href={action.href}>{action.label}</Link>
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={action.onClick}
              className="bg-[var(--green-400)] text-[var(--text-inverse)] hover:bg-[var(--green-500)]"
            >
              {action.label}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}