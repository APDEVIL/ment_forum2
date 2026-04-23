import type { Metadata } from "next";
import { UserTable } from "@/components/_components/moderation/UserTable";

export const metadata: Metadata = { title: "Users · Moderation" };

export default function ModerationUsersPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          User management
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Search members and take moderation actions.
        </p>
      </div>
      <UserTable />
    </div>
  );
}