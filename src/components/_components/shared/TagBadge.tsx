import Link from "next/link";
import { cn } from "@/utils/cn";

interface Tag {
  id:    string;
  name:  string;
  color: string;
}

interface TagBadgeProps {
  tag:       Tag;
  /** If true, clicking the badge navigates to /forum?tagId=<id>. */
  linkable?: boolean;
  /** Smaller pill — used inside compact post cards. */
  compact?:  boolean;
  className?: string;
}

export function TagBadge({
  tag,
  linkable = true,
  compact = false,
  className,
}: TagBadgeProps) {
  const style = {
    backgroundColor: `color-mix(in oklch, ${tag.color} 16%, transparent)`,
    borderColor:     `color-mix(in oklch, ${tag.color} 35%, transparent)`,
    color:           `color-mix(in oklch, ${tag.color} 85%, var(--text-primary))`,
  };

  const classes = cn(
    "inline-flex items-center gap-1 rounded-full border font-medium transition-colors",
    compact
      ? "px-2 py-0.5 text-[11px]"
      : "px-2.5 py-0.5 text-xs",
    linkable && "hover:opacity-80 cursor-pointer",
    className,
  );

  const dot = (
    <span
      className={cn(
        "inline-block rounded-full shrink-0",
        compact ? "h-1.5 w-1.5" : "h-2 w-2",
      )}
      style={{ backgroundColor: tag.color }}
      aria-hidden="true"
    />
  );

  if (linkable) {
    return (
      <Link
        href={`/forum?tagId=${tag.id}`}
        className={classes}
        style={style}
        aria-label={`Filter by tag: ${tag.name}`}
      >
        {dot}
        {tag.name}
      </Link>
    );
  }

  return (
    <span className={classes} style={style}>
      {dot}
      {tag.name}
    </span>
  );
}

// ── Multi-tag row helper ──────────────────────────────────────────────────────
// Used by PostCard and PostDetail to render a row of tags cleanly.

interface TagListProps {
  tags:      Tag[];
  linkable?: boolean;
  compact?:  boolean;
  max?:      number;          // clip after N tags and show "+N more"
  className?: string;
}

export function TagList({
  tags,
  linkable = true,
  compact = false,
  max,
  className,
}: TagListProps) {
  const visible  = max ? tags.slice(0, max) : tags;
  const overflow = max ? tags.length - max  : 0;

  if (tags.length === 0) return null;

  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {visible.map((tag) => (
        <TagBadge key={tag.id} tag={tag} linkable={linkable} compact={compact} />
      ))}
      {overflow > 0 && (
        <span className="inline-flex items-center rounded-full border border-[var(--surface-5)] bg-[var(--surface-3)] px-2.5 py-0.5 text-xs text-[var(--text-tertiary)]">
          +{overflow} more
        </span>
      )}
    </div>
  );
}