"use client";

import { useState } from "react";
import { ExternalLink, Phone } from "lucide-react";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { CrisisBanner } from "@/components/_components/forum/CrisisBanner";
import { EmptyState } from "@/components/_components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/utils/cn";
import {
  RESOURCE_CATEGORIES,
  RESOURCE_CATEGORY_LABELS,
  RESOURCE_CATEGORY_ICONS,
  type ResourceCategory,
} from "@/lib/constants";
import { api } from "@/trpc/react";
import { icons } from "lucide-react";

export function ResourcesClient() {
  const [category, setCategory] = useState<ResourceCategory | undefined>();

  const { data: resources, isPending } = api.resource.list.useQuery(
    { category },
    { staleTime: 5 * 60 * 1000 },
  );

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-lg font-semibold text-[var(--text-primary)]">Resources</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Curated mental health support, hotlines, and tools — verified by our moderators.
        </p>
      </div>

      {/* Crisis banner always visible at top */}
      <CrisisBanner severity="low" />

      {/* Category filter */}
      <ScrollArea className="w-full">
        <div className="flex gap-2 pb-1">
          <CategoryPill
            label="All"
            active={!category}
            icon={undefined}
            onClick={() => setCategory(undefined)}
          />
          {RESOURCE_CATEGORIES.map((cat) => (
            <CategoryPill
              key={cat}
              label={RESOURCE_CATEGORY_LABELS[cat]}
              icon={RESOURCE_CATEGORY_ICONS[cat]}
              active={category === cat}
              onClick={() => setCategory(category === cat ? undefined : cat)}
            />
          ))}
        </div>
        <ScrollBar orientation="horizontal" className="h-1.5" />
      </ScrollArea>

      {/* Resource grid */}
      {isPending ? (
        <ResourceGridSkeleton />
      ) : !resources || resources.length === 0 ? (
        <EmptyState
          icon="BookOpen"
          title="No resources found"
          description="Try a different category or check back later."
          compact
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {resources.map((resource) => (
            <ResourceCard key={resource.id} resource={resource} />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Category pill ─────────────────────────────────────────────────────────────

function CategoryPill({
  label,
  icon,
  active,
  onClick,
}: {
  label:   string;
  icon?:   string;
  active:  boolean;
  onClick: () => void;
}) {
  const Icon = icon ? icons[icon as keyof typeof icons] : null;

  return (
    <button
      onClick={onClick}
      className={cn(
        "flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1 text-sm font-medium transition-colors",
        active
          ? "border-[var(--green-600)] bg-[color-mix(in_oklch,var(--green-400)_15%,transparent)] text-[var(--green-300)]"
          : "border-[var(--surface-5)] bg-transparent text-[var(--text-secondary)] hover:border-[var(--surface-4)] hover:text-[var(--text-primary)]",
      )}
    >
      {Icon && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
      {label}
    </button>
  );
}

// ── Resource card ─────────────────────────────────────────────────────────────

function ResourceCard({
  resource,
}: {
  resource: {
    id:          string;
    title:       string;
    description: string | null;
    url:         string;
    phoneNumber: string | null;
    category:    string;
    region:      string;
  };
}) {
  const categoryLabel =
    RESOURCE_CATEGORY_LABELS[resource.category as ResourceCategory] ?? resource.category;
  const iconName =
    RESOURCE_CATEGORY_ICONS[resource.category as ResourceCategory];
  const Icon = iconName ? icons[iconName as keyof typeof icons] : null;
  const isCrisis = resource.category === "crisis" || resource.category === "hotline";

  return (
    <a
      href={resource.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "group flex gap-4 rounded-2xl border p-5 transition-colors",
        isCrisis
          ? "border-[color-mix(in_oklch,var(--color-crisis)_30%,transparent)] bg-[color-mix(in_oklch,var(--color-crisis)_5%,var(--surface-1))] hover:bg-[color-mix(in_oklch,var(--color-crisis)_8%,var(--surface-1))]"
          : "border-[var(--surface-5)] bg-[var(--surface-1)] hover:border-[var(--surface-4)] hover:bg-[var(--surface-2)]",
      )}
    >
      {/* Icon */}
      <div
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
          isCrisis
            ? "bg-[color-mix(in_oklch,var(--color-crisis)_15%,transparent)]"
            : "bg-[color-mix(in_oklch,var(--green-400)_12%,transparent)]",
        )}
      >
        {Icon && (
          <Icon
            className={cn(
              "h-5 w-5",
              isCrisis ? "text-[var(--color-crisis)]" : "text-[var(--green-400)]",
            )}
            aria-hidden="true"
          />
        )}
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-[var(--text-primary)] transition-colors group-hover:text-[var(--green-300)] line-clamp-1">
            {resource.title}
          </p>
          <span className="rounded-full bg-[var(--surface-3)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
            {categoryLabel}
          </span>
          {resource.region !== "global" && (
            <span className="rounded-full bg-[var(--surface-3)] px-2 py-0.5 text-[10px] text-[var(--text-tertiary)]">
              {resource.region.toUpperCase()}
            </span>
          )}
        </div>

        {resource.description && (
          <p className="text-xs leading-relaxed text-[var(--text-secondary)] line-clamp-2">
            {resource.description}
          </p>
        )}

        {resource.phoneNumber && (
          <p className="flex items-center gap-1 text-xs text-[var(--text-secondary)]">
            <Phone className="h-3 w-3" aria-hidden="true" />
            {resource.phoneNumber}
          </p>
        )}
      </div>

      {/* Arrow */}
      <ExternalLink
        className="h-4 w-4 shrink-0 self-start text-[var(--text-tertiary)] transition-colors group-hover:text-[var(--text-secondary)]"
        aria-hidden="true"
      />
    </a>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────

function ResourceGridSkeleton() {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex gap-4 rounded-2xl border border-[var(--surface-5)] bg-[var(--surface-1)] p-5">
          <Skeleton className="h-10 w-10 shrink-0 rounded-xl bg-[var(--surface-3)]" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-40 bg-[var(--surface-3)]" />
            <Skeleton className="h-3 w-full bg-[var(--surface-3)]" />
            <Skeleton className="h-3 w-3/4 bg-[var(--surface-3)]" />
          </div>
        </div>
      ))}
    </div>
  );
}