"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StatsCard }    from "@/components/_components/dashboard/StatsCard";
import { StreakWidget } from "@/components/_components/dashboard/StreakWidget";
import { MoodChart }    from "@/components/_components/dashboard/MoodChart";
import { api } from "@/trpc/react";

export function DashboardOverview() {
  const { data: stats, isPending } = api.user.getMyStats.useQuery();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-[var(--text-primary)]">Dashboard</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Your personal mental health overview.
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatsCard
          label="Posts shared"
          value={stats?.totalPosts ?? "—"}
          icon="MessageSquare"
          isPending={isPending}
        />
        <StatsCard
          label="Mood logs"
          value={stats?.totalMoodLogs ?? "—"}
          icon="Activity"
          accent="blue"
          isPending={isPending}
        />
        <StatsCard
          label="Day streak"
          value={stats?.currentStreak ?? "—"}
          icon="Flame"
          accent="amber"
          description="consecutive days logged"
          isPending={isPending}
        />
        <StatsCard
          label="Community"
          value="Active"
          icon="Users"
          accent="green"
          description="you're part of the community"
        />
      </div>

      {/* Streak + mood chart */}
      <div className="grid gap-4 lg:grid-cols-3">
        <StreakWidget className="lg:col-span-1" />
        <MoodChart    className="lg:col-span-2" />
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { href: "/dashboard/mood",      label: "Log mood",         desc: "Record how you feel today"  },
          { href: "/dashboard/anxiety",   label: "Anxiety check-in", desc: "Track your anxiety level"   },
          { href: "/dashboard/bookmarks", label: "Bookmarks",        desc: "Saved posts"                },
          { href: "/dashboard/settings",  label: "Settings",         desc: "Profile & preferences"      },
        ].map(({ href, label, desc }) => (
          <Link
            key={href}
            href={href}
            className="group flex items-center justify-between rounded-2xl border border-[var(--surface-5)] bg-[var(--surface-1)] p-4 transition-colors hover:border-[var(--surface-4)] hover:bg-[var(--surface-2)]"
          >
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)]">{label}</p>
              <p className="text-xs text-[var(--text-tertiary)]">{desc}</p>
            </div>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-[var(--text-tertiary)] transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        ))}
      </div>
    </div>
  );
}