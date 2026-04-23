"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X, PenSquare } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { NotificationBell } from "./NotificationBell";
import { ThemeToggle } from "./ThemeToggle";
import { UserAvatar } from "@/components/_components/shared/UserAvatar";
import { useDebounce } from "@/hooks/useDebounce";
import { useUser } from "@/providers/SessionProvider";
import { api } from "@/trpc/react";
import { cn } from "@/utils/cn";

export function Navbar() {
  const { user }            = useUser();
  const router              = useRouter();
  const [, startTransition] = useTransition();

  const [query,  setQuery]  = useState("");
  const debounced           = useDebounce(query, 350);

  const { data: profile } = api.user.getMyProfile.useQuery(undefined, {
    enabled:   !!user,
    staleTime: 5 * 60 * 1000,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length < 2) return;
    startTransition(() => {
      router.push(`/forum?search=${encodeURIComponent(query.trim())}`);
    });
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-[var(--surface-5)] bg-[var(--surface-0)]/90 px-4 backdrop-blur-sm md:px-6 lg:px-8">
      {/* Skip to content — accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--green-400)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[var(--text-inverse)]"
      >
        Skip to content
      </a>

      {/* Mobile logo — shown only on mobile where sidebar is hidden */}
      <Link
        href="/forum"
        className="flex shrink-0 items-center gap-2 lg:hidden"
        aria-label="Mend — go to forum"
      >
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--green-400)]">
          <span className="text-xs font-bold text-[var(--text-inverse)]" aria-hidden="true">M</span>
        </div>
        <span
          className="font-light text-[var(--text-primary)]"
          style={{ fontFamily: "var(--font-serif)", fontSize: "1.1rem" }}
        >
          Mend
        </span>
      </Link>

      {/* Search */}
      <form
        onSubmit={handleSearch}
        role="search"
        className="flex flex-1 items-center"
      >
        <div className="relative w-full max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search posts…"
            aria-label="Search forum posts"
            className={cn(
              "h-9 w-full rounded-xl border-[var(--surface-5)] bg-[var(--surface-2)] pl-9 pr-8 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]",
              "focus-visible:ring-1 focus-visible:ring-[var(--green-500)] focus-visible:border-[var(--green-600)]",
            )}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </form>

      {/* Right actions */}
      <div className="flex shrink-0 items-center gap-1.5">
        {/* New post shortcut */}
        {user && (
          <Button
            asChild
            size="sm"
            className="hidden gap-1.5 bg-[var(--green-400)] text-[var(--text-inverse)] hover:bg-[var(--green-500)] sm:flex"
          >
            <Link href="/forum/new">
              <PenSquare className="h-3.5 w-3.5" aria-hidden="true" />
              New post
            </Link>
          </Button>
        )}

        <ThemeToggle />

        {user ? (
          <>
            <NotificationBell />
            <Link href="/dashboard/settings" aria-label="Account settings">
              <UserAvatar
                name={profile?.displayName ?? user.name}
                avatarUrl={profile?.avatarUrl ?? null}
                size="sm"
                role={profile?.role}
                className="ring-2 ring-transparent hover:ring-[var(--green-400)] transition-all"
              />
            </Link>
          </>
        ) : (
          <Button
            asChild
            size="sm"
            className="bg-[var(--green-400)] text-[var(--text-inverse)] hover:bg-[var(--green-500)]"
          >
            <Link href="/sign-in">Sign in</Link>
          </Button>
        )}
      </div>
    </header>
  );
}