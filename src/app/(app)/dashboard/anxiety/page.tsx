import type { Metadata } from "next";
import { AnxietyForm }    from "@/components/_components/dashboard/AnxietyForm";
import { AnxietyHistory } from "@/components/_components/dashboard/AnxietyHistory";

export const metadata: Metadata = { title: "Anxiety check-in" };

export default function AnxietyPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="text-lg font-semibold text-[var(--text-primary)]">
          Anxiety check-in
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Track your anxiety levels and identify patterns over time.
        </p>
      </div>

      <div className="rounded-2xl border border-[var(--surface-5)] bg-[var(--surface-1)] p-6">
        <AnxietyForm />
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
          Recent check-ins
        </h2>
        <AnxietyHistory limit={10} />
      </div>
    </div>
  );
}