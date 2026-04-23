"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { icons } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { UserAvatar } from "@/components/_components/shared/UserAvatar";
import { cn } from "@/utils/cn";
import { NAV_ITEMS, MOD_NAV_ITEMS } from "@/lib/constants";
import { useUser, useIsMod } from "@/providers/SessionProvider";
import { api } from "@/trpc/react";

export function Sidebar() {
  const pathname   = usePathname();
  const { user }   = useUser();
  const isMod      = useIsMod();

  const { data: profile } = api.user.getMyProfile.useQuery(undefined, {
    enabled:   !!user,
    staleTime: 5 * 60 * 1000,
  });

  const { data: notifCount } = api.notification.getUnreadCount.useQuery(
    undefined,
    { enabled: !!user, refetchInterval: 30_000 },
  );

  return (
    <div className="flex h-full flex-col border-r border-[var(--surface-5)] bg-[var(--surface-2)]">
      {/* Logo */}
      <div className="flex h-16 shrink-0 items-center px-5">
        <Link
          href="/forum"
          className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] rounded-lg"
          aria-label="Mend — go to forum"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--green-400)]">
            <span className="text-sm font-bold text-[var(--text-inverse)]" aria-hidden="true">M</span>
          </div>
          <span
            className="font-[var(--font-serif)] text-xl font-light text-[var(--text-primary)]"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Mend
          </span>
        </Link>
      </div>

      <Separator className="bg-[var(--surface-5)]" />

      <ScrollArea className="flex-1 py-3">
        {/* Primary nav */}
        <nav aria-label="Main navigation" className="px-3">
          <ul className="space-y-0.5">
            {NAV_ITEMS.map(({ href, label, icon }) => {
              const active   = pathname === href || (href !== "/forum" && pathname.startsWith(href));
              const Icon     = icons[icon as keyof typeof icons];
              const isAlerts = href === "/notifications";
              const badge    = isAlerts && notifCount?.count ? notifCount.count : 0;

              return (
                <li key={href}>
                  <Link
                    href={href}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                      active
                        ? "sidebar-link-active"
                        : "text-[var(--text-secondary)] hover:bg-[var(--surface-4)] hover:text-[var(--text-primary)]",
                    )}
                    aria-current={active ? "page" : undefined}
                  >
                    {Icon && (
                      <Icon
                        className={cn(
                          "h-4.5 w-4.5 shrink-0",
                          active ? "text-[var(--green-400)]" : "text-[var(--text-tertiary)]",
                        )}
                        aria-hidden="true"
                      />
                    )}
                    {label}
                    {badge > 0 && (
                      <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--green-400)] px-1.5 text-[10px] font-bold text-[var(--text-inverse)]">
                        {badge > 99 ? "99+" : badge}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Mod nav */}
        {isMod && (
          <>
            <div className="mx-3 my-3">
              <Separator className="bg-[var(--surface-5)]" />
            </div>
            <nav aria-label="Moderation" className="px-3">
              <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
                Moderation
              </p>
              <ul className="space-y-0.5">
                {MOD_NAV_ITEMS.map(({ href, label, icon }) => {
                  const active = pathname.startsWith(href);
                  const Icon   = icons[icon as keyof typeof icons];
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                          active
                            ? "sidebar-link-active"
                            : "text-[var(--text-secondary)] hover:bg-[var(--surface-4)] hover:text-[var(--text-primary)]",
                        )}
                        aria-current={active ? "page" : undefined}
                      >
                        {Icon && (
                          <Icon
                            className={cn(
                              "h-4 w-4 shrink-0",
                              active ? "text-[var(--green-400)]" : "text-[var(--text-tertiary)]",
                            )}
                            aria-hidden="true"
                          />
                        )}
                        {label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </>
        )}
      </ScrollArea>

      <Separator className="bg-[var(--surface-5)]" />

      {/* User profile footer */}
      <div className="shrink-0 p-3">
        {user ? (
          <Link
            href="/dashboard/settings"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-[var(--surface-4)]"
          >
            <UserAvatar
              name={profile?.displayName ?? user.name}
              avatarUrl={profile?.avatarUrl ?? null}
              size="sm"
              role={profile?.role}
              showRoleTooltip
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                {profile?.displayName ?? user.name ?? "Member"}
              </p>
              <p className="truncate text-xs text-[var(--text-tertiary)]">
                {user.email}
              </p>
            </div>
          </Link>
        ) : (
          <Link
            href="/sign-in"
            className="flex w-full items-center justify-center rounded-xl bg-[var(--green-400)] px-4 py-2.5 text-sm font-medium text-[var(--text-inverse)] transition-colors hover:bg-[var(--green-500)]"
          >
            Sign in
          </Link>
        )}
      </div>
    </div>
  );
}