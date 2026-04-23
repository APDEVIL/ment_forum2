import type { Metadata } from "next";
import { ResourceQueue } from "@/components/_components/moderation/ResourceQueue";

export const metadata: Metadata = { title: "Resources · Moderation" };

export default function ModerationResourcesPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          Resource verification
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Review and verify community-suggested mental health resources.
        </p>
      </div>
      <ResourceQueue />
    </div>
  );
}