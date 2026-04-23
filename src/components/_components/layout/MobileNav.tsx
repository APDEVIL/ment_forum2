"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { icons, PenSquare } from "lucide-react";
import { cn } from "@/utils/cn";
import { NAV_ITEMS } from "@/lib/constants";
import { useUser } from "@/providers/SessionProvider";
import { api } from "@/trpc/react";

/**
 * Bottom navigation bar — visible only on mobile (lg:hidden).
 * Shows the 4 primary nav items + a centered "New post" FAB.
 */
export function MobileNav() {
  const pathname = usePathname();
  const { user } = useUser();

  const { data: countData } = api.notification.getUnreadCount.useQuery(
    undefined,
    { enabled: !!user, refetchInterval: 30_000 },
  );

  const unread = countData?.count ?? 0;

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 flex h-16 items-center border-t border-[var(--surface-5)] bg-[var(--surface-2)]/95 backdrop-blur-sm lg:hidden"
    >
      {/* Split nav around a center FAB slot */}
      <div className="flex w-full items-center px-2">
        {NAV_ITEMS.slice(0, 2).map(({ href, label, icon }) => (
          <MobileNavItem
            key={href}
            href={href}
            label={label}
            icon={icon}
            active={pathname === href || (href !== "/forum" && pathname.startsWith(href))}
            badge={href === "/notifications" ? unread : 0}
          />
        ))}

        {/* Center FAB — new post */}
        <div className="relative mx-1 flex flex-1 justify-center">
          {user ? (
            <Link
              href="/forum/new"
              aria-label="Create a new post"
              className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--green-400)] text-[var(--text-inverse)] shadow-lg transition-transform hover:scale-105 active:scale-95"
            >
              <PenSquare className="h-5 w-5" aria-hidden="true" />
            </Link>
          ) : (
            <Link
              href="/sign-in"
              aria-label="Sign in"
              className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--surface-4)] text-[var(--text-secondary)]"
            >
              <PenSquare className="h-5 w-5" aria-hidden="true" />
            </Link>
          )}
        </div>

        {NAV_ITEMS.slice(2, 4).map(({ href, label, icon }) => (
          <MobileNavItem
            key={href}
            href={href}
            label={label}
            icon={icon}
            active={pathname === href || (href !== "/forum" && pathname.startsWith(href))}
            badge={href === "/notifications" ? unread : 0}
          />
        ))}
      </div>
    </nav>
  );
}

// ── Nav item ──────────────────────────────────────────────────────────────────

function MobileNavItem({
  href,
  label,
  icon,
  active,
  badge,
}: {
  href:   string;
  label:  string;
  icon:   string;
  active: boolean;
  badge:  number;
}) {
  const Icon = icons[icon as keyof typeof icons];

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex flex-1 flex-col items-center gap-0.5 py-2 text-center transition-colors",
        active
          ? "text-[var(--green-400)]"
          : "text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]",
      )}
    >
      <div className="relative">
        {Icon && <Icon className="h-5 w-5" aria-hidden="true" />}
        {badge > 0 && (
          <span
            className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--green-400)] px-1 text-[10px] font-bold text-[var(--text-inverse)]"
            aria-hidden="true"
          >
            {badge > 99 ? "99+" : badge}
          </span>
        )}
      </div>
      <span className="text-[10px] font-medium">{label}</span>
    </Link>
  );
}