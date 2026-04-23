"use client";

import { toast } from "sonner";
import { ExternalLink, CheckCircle2, Trash2, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/_components/shared/EmptyState";
import { ErrorState } from "@/components/_components/shared/ErrorState";
import { cn } from "@/utils/cn";
import { RESOURCE_CATEGORY_LABELS } from "@/lib/constants";
import { formatRelative } from "@/utils/formatDate";
import { api, type RouterOutputs } from "@/trpc/react";

type ResourceRow = RouterOutputs["resource"]["listAll"][number];

export function ResourceQueue() {
  const utils = api.useUtils();

  const { data: resources, isPending, isError, refetch } =
    api.resource.listAll.useQuery({ });

  const { mutate: verify, isPending: isVerifying } =
    api.resource.verify.useMutation({
      onSuccess: async (_, vars) => {
        toast.success(vars.isVerified ? "Resource verified and published." : "Resource unpublished.");
        await utils.resource.listAll.invalidate();
      },
      onError: () => toast.error("Couldn't update resource."),
    });

  const { mutate: deleteResource, isPending: isDeleting } =
    api.resource.delete.useMutation({
      onSuccess: async () => {
        toast.success("Resource removed.");
        await utils.resource.listAll.invalidate();
      },
      onError: () => toast.error("Couldn't delete resource."),
    });

  const pending  = resources?.filter((r) => !r.isVerified) ?? [];
  const verified = resources?.filter((r) =>  r.isVerified) ?? [];

  if (isPending) return <ResourceQueueSkeleton />;
  if (isError)   return <ErrorState onRetry={() => refetch()} compact />;

  return (
    <div className="space-y-8">
      {/* Pending verification */}
      <section>
        <h3 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
          Pending verification
          {pending.length > 0 && (
            <span className="ml-2 rounded-full bg-[color-mix(in_oklch,var(--color-warning)_15%,transparent)] px-2 py-0.5 text-xs text-[var(--color-warning)]">
              {pending.length}
            </span>
          )}
        </h3>

        {pending.length === 0 ? (
          <EmptyState
            icon="CheckSquare"
            title="Nothing pending"
            description="All suggested resources have been reviewed."
            compact
          />
        ) : (
          <div className="space-y-3">
            {pending.map((resource) => (
              <ResourceCard
                key={resource.id}
                resource={resource}
                onVerify={() => verify({ resourceId: resource.id, isVerified: true })}
                onDelete={() => {
                  if (confirm("Delete this resource permanently?")) {
                    deleteResource({ resourceId: resource.id });
                  }
                }}
                isActioning={isVerifying || isDeleting}
              />
            ))}
          </div>
        )}
      </section>

      {/* Verified resources — compact list for unpublishing */}
      {verified.length > 0 && (
        <section>
          <h3 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
            Published resources
            <span className="ml-2 rounded-full bg-[color-mix(in_oklch,var(--green-400)_15%,transparent)] px-2 py-0.5 text-xs text-[var(--green-300)]">
              {verified.length}
            </span>
          </h3>

          <div className="space-y-2">
            {verified.map((resource) => (
              <ResourceCard
                key={resource.id}
                resource={resource}
                onVerify={() => verify({ resourceId: resource.id, isVerified: false })}
                onDelete={() => {
                  if (confirm("Delete this resource permanently?")) {
                    deleteResource({ resourceId: resource.id });
                  }
                }}
                isActioning={isVerifying || isDeleting}
                compact
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

// ── Resource card ─────────────────────────────────────────────────────────────

function ResourceCard({
  resource,
  onVerify,
  onDelete,
  isActioning,
  compact = false,
}: {
  resource:    ResourceRow;
  onVerify:    () => void;
  onDelete:    () => void;
  isActioning: boolean;
  compact?:    boolean;
}) {
  const categoryLabel =
    RESOURCE_CATEGORY_LABELS[resource.category as keyof typeof RESOURCE_CATEGORY_LABELS] ??
    resource.category;

  return (
    <div
      className={cn(
        "rounded-xl border border-[var(--surface-5)] bg-[var(--surface-1)] transition-colors",
        compact ? "px-4 py-3" : "p-5",
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        {/* Info */}
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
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

          {!compact && resource.description && (
            <p className="text-xs leading-relaxed text-[var(--text-secondary)] line-clamp-2">
              {resource.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-0.5">
            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs text-[var(--green-400)] hover:text-[var(--green-300)] transition-colors"
            >
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
              {resource.url}
            </a>
            {resource.phoneNumber && (
              <span className="flex items-center gap-1 text-xs text-[var(--text-secondary)]">
                <Phone className="h-3 w-3" aria-hidden="true" />
                {resource.phoneNumber}
              </span>
            )}
            <span className="text-xs text-[var(--text-tertiary)]">
              Added {formatRelative(resource.createdAt)}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2">
          <Button
            size="sm"
            variant={resource.isVerified ? "outline" : "default"}
            disabled={isActioning}
            onClick={onVerify}
            className={cn(
              "gap-1.5",
              resource.isVerified
                ? "border-[var(--surface-5)] text-[var(--text-secondary)] hover:text-[var(--color-warning)]"
                : "bg-[var(--green-400)] text-[var(--text-inverse)] hover:bg-[var(--green-500)]",
            )}
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            {resource.isVerified ? "Unpublish" : "Verify & publish"}
          </Button>

          <Button
            size="sm"
            variant="ghost"
            disabled={isActioning}
            onClick={onDelete}
            className="gap-1.5 text-[var(--text-tertiary)] hover:text-[var(--color-danger)]"
            aria-label={`Delete resource: ${resource.title}`}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────

function ResourceQueueSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="flex items-start justify-between gap-3 rounded-xl border border-[var(--surface-5)] bg-[var(--surface-1)] p-5"
        >
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-48 bg-[var(--surface-3)]" />
            <Skeleton className="h-3 w-full bg-[var(--surface-3)]" />
            <Skeleton className="h-3 w-32 bg-[var(--surface-3)]" />
          </div>
          <div className="flex gap-2 shrink-0">
            <Skeleton className="h-8 w-28 rounded-lg bg-[var(--surface-3)]" />
            <Skeleton className="h-8 w-8 rounded-lg bg-[var(--surface-3)]" />
          </div>
        </div>
      ))}
    </div>
  );
}