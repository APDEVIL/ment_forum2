import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/server/better-auth";
import { db } from "@/server/db";
import { userProfiles } from "@/server/db/schema";
import { eq } from "drizzle-orm";
import { ModTabs } from "./_tabs";
import { cn } from "@/utils/cn";

export default async function ModerationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Server-side role check — never reaches client if unauthorized
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/sign-in");

  const profile = await db.query.userProfiles.findFirst({
    where: eq(userProfiles.userId, session.user.id),
    columns: { role: true },
  });

  if (!profile || profile.role === "user") redirect("/forum");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-[var(--text-primary)]">
            Moderation
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {profile.role === "admin" ? "Admin & moderation panel" : "Moderator panel"}
          </p>
        </div>

        <span
          className={cn(
            "rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide",
            profile.role === "admin"
              ? "bg-[color-mix(in_oklch,var(--color-warning)_15%,transparent)] text-[var(--color-warning)]"
              : "bg-[color-mix(in_oklch,var(--green-400)_15%,transparent)] text-[var(--green-300)]",
          )}
        >
          {profile.role}
        </span>
      </div>

      {/* Client tab nav — needs usePathname for active state */}
      <ModTabs />

      {children}
    </div>
  );
}