import type { Metadata } from "next";
import { MoodLogForm } from "@/components/_components/dashboard/MoodLogForm";
import { MoodChart }   from "@/components/_components/dashboard/MoodChart";

export const metadata: Metadata = { title: "Mood log" };

export default function MoodPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="text-lg font-semibold text-[var(--text-primary)]">Mood log</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          How are you feeling right now? Logging daily builds a picture of your wellbeing over time.
        </p>
      </div>

      <div className="rounded-2xl border border-[var(--surface-5)] bg-[var(--surface-1)] p-6">
        <MoodLogForm />
      </div>

      <MoodChart />
    </div>
  );
}