"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useTransition } from "react";
import { SlidersHorizontal, TrendingUp, Clock } from "lucide-react";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/utils/cn";
import {
  POST_CATEGORIES,
  POST_CATEGORY_LABELS,
  type PostCategory,
} from "@/lib/constants";
import { api } from "@/trpc/react";

interface FilterBarProps {
  className?: string;
}

export function FilterBar({ className }: FilterBarProps) {
  const router = useRouter();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const category = params.get("category") as PostCategory | null;
  const tagId = params.get("tagId");
  const sortBy = (params.get("sortBy") ?? "latest") as "latest" | "top";

  const { data: tags } = api.post.listTags.useQuery(undefined, {
    staleTime: 10 * 60 * 1000,
  });

  const push = useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v === null) next.delete(k);
        else next.set(k, v);
      }
      // Reset to page 1 on filter change
      next.delete("cursor");
      startTransition(() => router.push(`/forum?${next.toString()}`));
    },
    [params, router],
  );

  const setCategory = (cat: PostCategory | null) =>
    push({ category: cat });

  const setTag = (id: string | null) => push({ tagId: id });

  const setSort = (s: "latest" | "top") => push({ sortBy: s });

  return (
    <div
      className={cn(
        "flex flex-col gap-3",
        isPending && "opacity-60 pointer-events-none transition-opacity",
        className,
      )}
    >
      {/* Sort + filter row */}
      <div className="flex items-center justify-between gap-2">
        {/* Sort toggle */}
        <div className="flex items-center gap-1 rounded-xl bg-[var(--surface-2)] p-1">
          <button
            onClick={() => setSort("latest")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
              sortBy === "latest"
                ? "bg-[var(--surface-4)] text-[var(--text-primary)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
            )}
          >
            <Clock className="h-3.5 w-3.5" />
            Latest
          </button>
          <button
            onClick={() => setSort("top")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
              sortBy === "top"
                ? "bg-[var(--surface-4)] text-[var(--text-primary)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
            )}
          >
            <TrendingUp className="h-3.5 w-3.5" />
            Top
          </button>
        </div>

        {/* Tag filter dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className={cn(
                "gap-1.5 border-[var(--surface-5)] bg-[var(--surface-2)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
                tagId && "border-[var(--green-600)] text-[var(--green-300)]",
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {tagId
                ? (tags?.find((t) => t.id === tagId)?.name ?? "Tag")
                : "Filter by tag"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="max-h-64 overflow-y-auto border-[var(--surface-5)] bg-[var(--surface-2)]"
          >
            <DropdownMenuRadioGroup
              value={tagId ?? ""}
              onValueChange={(v) => setTag(v === "" ? null : v)}
            >
              <DropdownMenuRadioItem value="" className="text-[var(--text-secondary)]">
                All tags
              </DropdownMenuRadioItem>
              {tags?.map((tag) => (
                <DropdownMenuRadioItem key={tag.id} value={tag.id}>
                  <span
                    className="mr-2 inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: tag.color }}
                  />
                  {tag.name}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Category pills — horizontal scroll */}
      <ScrollArea className="w-full">
        <div className="flex gap-2 pb-1">
          <CategoryPill
            label="All"
            active={!category}
            onClick={() => setCategory(null)}
          />
          {POST_CATEGORIES.map((cat) => (
            <CategoryPill
              key={cat}
              label={POST_CATEGORY_LABELS[cat]}
              active={category === cat}
              onClick={() =>
                setCategory(category === cat ? null : cat)
              }
            />
          ))}
        </div>
        <ScrollBar orientation="horizontal" className="h-1.5" />
      </ScrollArea>
    </div>
  );
}

// ── Internal pill ─────────────────────────────────────────────────────────────

function CategoryPill({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "whitespace-nowrap rounded-full border px-3.5 py-1 text-sm font-medium transition-colors",
        active
          ? "border-[var(--green-600)] bg-[color-mix(in_oklch,var(--green-400)_15%,transparent)] text-[var(--green-300)]"
          : "border-[var(--surface-5)] bg-transparent text-[var(--text-secondary)] hover:border-[var(--surface-4)] hover:text-[var(--text-primary)]",
      )}
    >
      {label}
    </button>
  );
}