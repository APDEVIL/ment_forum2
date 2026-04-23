"use client";

import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/utils/cn";
import { getInitials } from "@/utils/truncate";
import { ROLE_COLORS, ROLE_LABELS, type UserRole } from "@/lib/constants";

// ── Size map ──────────────────────────────────────────────────────────────────

const SIZE = {
  xs: { avatar: "h-6 w-6",   text: "text-[10px]", dot: "h-2 w-2"   },
  sm: { avatar: "h-8 w-8",   text: "text-xs",     dot: "h-2.5 w-2.5" },
  md: { avatar: "h-10 w-10", text: "text-sm",     dot: "h-3 w-3"   },
  lg: { avatar: "h-14 w-14", text: "text-base",   dot: "h-3.5 w-3.5" },
  xl: { avatar: "h-20 w-20", text: "text-xl",     dot: "h-4 w-4"   },
} as const;

type AvatarSize = keyof typeof SIZE;

interface UserAvatarProps {
  name:        string | null | undefined;
  avatarUrl:   string | null | undefined;
  size?:       AvatarSize;
  isAnonymous?: boolean;
  role?:       string | null;
  /** Show role label in a tooltip on hover. */
  showRoleTooltip?: boolean;
  className?:  string;
}

export function UserAvatar({
  name,
  avatarUrl,
  size = "md",
  isAnonymous = false,
  role,
  showRoleTooltip = false,
  className,
}: UserAvatarProps) {
  const s = SIZE[size];

  // Anonymous: show a neutral ghost avatar
  if (isAnonymous) {
    return (
      <div
        className={cn(
          "relative flex shrink-0 items-center justify-center rounded-full",
          "bg-[var(--surface-4)] text-[var(--text-tertiary)]",
          s.avatar,
          className,
        )}
        aria-label="Anonymous member"
      >
        <AnonIcon className={cn("opacity-60", size === "xs" || size === "sm" ? "h-3.5 w-3.5" : "h-5 w-5")} />
      </div>
    );
  }

  const initials = getInitials(name);
  const typedRole = (USER_ROLES_SET.has(role as UserRole) ? role : undefined) as UserRole | undefined;

  const avatar = (
    <div className={cn("relative shrink-0", className)}>
      <Avatar className={cn(s.avatar, "ring-1 ring-[var(--surface-5)]")}>
        {avatarUrl && (
          <AvatarImage
            src={avatarUrl}
            alt={name ?? "Member"}
            className="object-cover"
          />
        )}
        <AvatarFallback
          className="bg-[color-mix(in_oklch,var(--green-400)_18%,var(--surface-3))] text-[var(--green-300)]"
          style={{ fontSize: s.text.replace("text-", "").includes("[") ? undefined : undefined }}
        >
          <span className={cn("font-semibold leading-none", s.text)}>
            {initials}
          </span>
        </AvatarFallback>
      </Avatar>

      {/* Role dot indicator */}
      {typedRole && typedRole !== "user" && (
        <span
          className={cn(
            "absolute -bottom-0.5 -right-0.5 rounded-full ring-2 ring-[var(--surface-1)]",
            s.dot,
            typedRole === "admin"
              ? "bg-[var(--color-warning)]"
              : "bg-[var(--green-400)]",
          )}
          aria-hidden="true"
        />
      )}
    </div>
  );

  if (showRoleTooltip && typedRole && typedRole !== "user") {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          {avatar}
        </TooltipTrigger>
        <TooltipContent
          className="border-[var(--surface-5)] bg-[var(--surface-3)] text-[var(--text-primary)]"
        >
          {ROLE_LABELS[typedRole]}
        </TooltipContent>
      </Tooltip>
    );
  }

  return avatar;
}

// ── Anonymous ghost icon (inline SVG) ─────────────────────────────────────────

function AnonIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
      <line x1="9" y1="8" x2="9.01" y2="8" />
      <line x1="15" y1="8" x2="15.01" y2="8" />
    </svg>
  );
}

// ── Role set for type narrowing ───────────────────────────────────────────────

import { USER_ROLES } from "@/lib/constants";
const USER_ROLES_SET = new Set<string>(USER_ROLES);