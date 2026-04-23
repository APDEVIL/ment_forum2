"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flag, AlertTriangle, Users, CheckSquare } from "lucide-react";
import { cn } from "@/utils/cn";

const TABS = [
  { href: "/moderation",           label: "Reports",   Icon: Flag           },
  { href: "/moderation/crisis",    label: "Crisis",    Icon: AlertTriangle  },
  { href: "/moderation/users",     label: "Users",     Icon: Users          },
  { href: "/moderation/resources", label: "Resources", Icon: CheckSquare    },
] as const;

export function ModTabs() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Moderation sections"
      className="flex gap-1 overflow-x-auto rounded-xl border border-[var(--surface-5)] bg-[var(--surface-2)] p-1"
    >
      {TABS.map(({ href, label, Icon }) => {
        // Exact match for /moderation, prefix match for sub-routes
        const active =
          href === "/moderation"
            ? pathname === "/moderation"
            : pathname.startsWith(href);

        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-[var(--surface-4)] text-[var(--text-primary)]"
                : "text-[var(--text-secondary)] hover:bg-[var(--surface-3)] hover:text-[var(--text-primary)]",
            )}
          >
            <Icon
              className={cn(
                "h-4 w-4 shrink-0",
                active ? "text-[var(--green-400)]" : "text-[var(--text-tertiary)]",
              )}
              aria-hidden="true"
            />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}