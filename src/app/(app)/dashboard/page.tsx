import type { Metadata } from "next";
import { api, HydrateClient } from "@/trpc/server";
import { DashboardOverview } from "./_overview";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  // Prefetch on the server so the client island gets data immediately
  // with no loading waterfall on first paint
  void api.user.getMyStats.prefetch();
  void api.user.getMoodHistory.prefetch({ days: 30 });

  return (
    <HydrateClient>
      <DashboardOverview />
    </HydrateClient>
  );
}