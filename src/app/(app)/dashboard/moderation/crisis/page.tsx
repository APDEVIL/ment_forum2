import type { Metadata } from "next";
import { CrisisFlagList } from "@/components/_components/moderation/CrisisFlagList";

export const metadata: Metadata = { title: "Crisis flags · Moderation" };

export default function CrisisPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          Crisis flag queue
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Posts auto-flagged by keyword detection. Review and mark each one.
        </p>
      </div>
      <CrisisFlagList />
    </div>
  );
}