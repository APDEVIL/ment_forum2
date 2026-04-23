"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/utils/cn";
import {
  REACTION_COLORS,
  REACTION_EMOJI,
  REACTION_LABELS,
  REACTION_TYPES,
  type ReactionType,
} from "@/lib/constants";
import { compactCount } from "@/utils/truncate";
import { api } from "@/trpc/react";
import { useUser } from "@/providers/SessionProvider";

interface ReactionCount {
  type: ReactionType;
  count: number;
}

interface ReactionBarProps {
  postId: string;
  /** Initial reaction counts from the SSR-rendered post. */
  initialCounts: ReactionCount[];
  /** Reaction types the current user has already applied. */
  initialMyReactions: ReactionType[];
  className?: string;
}

export function ReactionBar({
  postId,
  initialCounts,
  initialMyReactions,
  className,
}: ReactionBarProps) {
  const { user } = useUser();

  // Optimistic local state
  const [myReactions, setMyReactions] =
    useState<Set<ReactionType>>(new Set(initialMyReactions));
  const [counts, setCounts] = useState<Record<ReactionType, number>>(() => {
    const map: Partial<Record<ReactionType, number>> = {};
    for (const r of initialCounts) map[r.type] = r.count;
    return {
      support: 0,
      hug: 0,
      relate: 0,
      strength: 0,
      hopeful: 0,
      ...map,
    };
  });

  const { mutate: toggleReaction, isPending } =
    api.reaction.toggle.useMutation({
      onMutate: ({ type }) => {
        // Optimistic update
        const isActive = myReactions.has(type);
        setMyReactions((prev) => {
          const next = new Set(prev);
          isActive ? next.delete(type) : next.add(type);
          return next;
        });
        setCounts((prev) => ({
          ...prev,
          [type]: prev[type] + (isActive ? -1 : 1),
        }));
      },
      onError: (_, { type }) => {
        // Rollback
        const isActive = myReactions.has(type);
        setMyReactions((prev) => {
          const next = new Set(prev);
          isActive ? next.delete(type) : next.add(type);
          return next;
        });
        setCounts((prev) => ({
          ...prev,
          [type]: prev[type] + (isActive ? 1 : -1),
        }));
        toast.error("Couldn't save reaction. Try again.");
      },
    });

  const handleToggle = (type: ReactionType) => {
    if (!user) {
      toast.error("Sign in to react to posts.");
      return;
    }
    if (isPending) return;
    toggleReaction({ postId, type });
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {REACTION_TYPES.map((type) => {
        const active = myReactions.has(type);
        const count = counts[type];
        const color = REACTION_COLORS[type];

        return (
          <Tooltip key={type}>
            <TooltipTrigger asChild>
              <button
                onClick={() => handleToggle(type)}
                disabled={isPending}
                aria-label={`${REACTION_LABELS[type]}${count > 0 ? ` (${count})` : ""}`}
                aria-pressed={active}
                className={cn(
                  "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-sm transition-all duration-150",
                  "hover:scale-105 active:scale-95",
                  active
                    ? "border-transparent text-[var(--text-primary)]"
                    : "border-[var(--surface-5)] bg-transparent text-[var(--text-secondary)] hover:border-[var(--surface-4)] hover:text-[var(--text-primary)]",
                )}
                style={
                  active
                    ? {
                        backgroundColor: `color-mix(in oklch, ${color} 18%, transparent)`,
                        borderColor: `color-mix(in oklch, ${color} 45%, transparent)`,
                      }
                    : undefined
                }
              >
                <span className="text-base leading-none">
                  {REACTION_EMOJI[type]}
                </span>
                {count > 0 && (
                  <span
                    className={cn(
                      "text-xs font-medium tabular-nums",
                      active ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)]",
                    )}
                  >
                    {compactCount(count)}
                  </span>
                )}
              </button>
            </TooltipTrigger>
            <TooltipContent
              side="top"
              className="border-[var(--surface-5)] bg-[var(--surface-3)] text-[var(--text-primary)]"
            >
              {REACTION_LABELS[type]}
            </TooltipContent>
          </Tooltip>
        );
      })}
    </div>
  );
}