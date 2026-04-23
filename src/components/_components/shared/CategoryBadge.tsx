import { icons, type LucideProps } from "lucide-react";
import Link from "next/link";
import { cn } from "@/utils/cn";
import {
  POST_CATEGORY_ICONS,
  POST_CATEGORY_LABELS,
  type PostCategory,
} from "@/lib/constants";

// ── Per-category color map (CSS-var safe, dark-mode correct) ──────────────────

const CATEGORY_STYLES: Record<
  PostCategory,
  { bg: string; text: string; border: string }
> = {
  anxiety:       { bg: "bg-[color-mix(in_oklch,#2e86c1_12%,transparent)]",  text: "text-[#7ab8d4]",  border: "border-[color-mix(in_oklch,#2e86c1_30%,transparent)]"  },
  depression:    { bg: "bg-[color-mix(in_oklch,#8e44ad_12%,transparent)]",  text: "text-[#b07ecc]",  border: "border-[color-mix(in_oklch,#8e44ad_30%,transparent)]"  },
  grief:         { bg: "bg-[color-mix(in_oklch,#e74c3c_12%,transparent)]",  text: "text-[#e07070]",  border: "border-[color-mix(in_oklch,#e74c3c_30%,transparent)]"  },
  trauma:        { bg: "bg-[color-mix(in_oklch,#c0392b_12%,transparent)]",  text: "text-[#d4756b]",  border: "border-[color-mix(in_oklch,#c0392b_30%,transparent)]"  },
  recovery:      { bg: "bg-[color-mix(in_oklch,#6aad2a_12%,transparent)]",  text: "text-[#8fc45a]",  border: "border-[color-mix(in_oklch,#6aad2a_30%,transparent)]"  },
  relationships: { bg: "bg-[color-mix(in_oklch,#d4872a_12%,transparent)]",  text: "text-[#d4a060]",  border: "border-[color-mix(in_oklch,#d4872a_30%,transparent)]"  },
  self_care:     { bg: "bg-[color-mix(in_oklch,#27ae60_12%,transparent)]",  text: "text-[#5fc48a]",  border: "border-[color-mix(in_oklch,#27ae60_30%,transparent)]"  },
  medication:    { bg: "bg-[color-mix(in_oklch,#888780_12%,transparent)]",  text: "text-[#a8a8a0]",  border: "border-[color-mix(in_oklch,#888780_30%,transparent)]"  },
  therapy:       { bg: "bg-[color-mix(in_oklch,#4e9118_12%,transparent)]",  text: "text-[#7ab040]",  border: "border-[color-mix(in_oklch,#4e9118_30%,transparent)]"  },
  general:       { bg: "bg-[var(--surface-3)]",                             text: "text-[var(--text-secondary)]", border: "border-[var(--surface-5)]" },
};

// ── Dynamic icon resolver ─────────────────────────────────────────────────────

function DynamicIcon({
  name,
  ...props
}: { name: string } & LucideProps) {
  const Icon = icons[name as keyof typeof icons];
  if (!Icon) return null;
  return <Icon {...props} />;
}

// ── Component ─────────────────────────────────────────────────────────────────

interface CategoryBadgeProps {
  category:   PostCategory;
  /** Links to /forum?category=<cat> on click. Default true. */
  linkable?:  boolean;
  /** Omit the icon — used in very tight spaces. */
  hideIcon?:  boolean;
  /** Larger pill variant for post detail pages. */
  large?:     boolean;
  className?: string;
}

export function CategoryBadge({
  category,
  linkable = true,
  hideIcon = false,
  large = false,
  className,
}: CategoryBadgeProps) {
  const styles  = CATEGORY_STYLES[category];
  const label   = POST_CATEGORY_LABELS[category];
  const iconName = POST_CATEGORY_ICONS[category];

  const classes = cn(
    "inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap transition-opacity",
    large  ? "px-3 py-1 text-sm"     : "px-2.5 py-0.5 text-xs",
    styles.bg,
    styles.text,
    styles.border,
    linkable && "hover:opacity-80 cursor-pointer",
    className,
  );

  const content = (
    <>
      {!hideIcon && (
        <DynamicIcon
          name={iconName}
          className={cn("shrink-0", large ? "h-3.5 w-3.5" : "h-3 w-3")}
          aria-hidden="true"
        />
      )}
      {label}
    </>
  );

  if (linkable) {
    return (
      <Link
        href={`/forum?category=${category}`}
        className={classes}
        aria-label={`Filter by category: ${label}`}
      >
        {content}
      </Link>
    );
  }

  return (
    <span className={classes} aria-label={`Category: ${label}`}>
      {content}
    </span>
  );
}