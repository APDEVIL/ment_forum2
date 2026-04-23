// ═══════════════════════════════════════════════════════════════════════════════
// FILE: src/app/(app)/resources/page.tsx
// ═══════════════════════════════════════════════════════════════════════════════
import type { Metadata } from "next";
import { api, HydrateClient } from "@/trpc/server";
import { ResourcesClient } from "./_client";

export const metadata: Metadata = { title: "Resources" };

export default async function ResourcesPage() {
  void api.resource.list.prefetch({});
  return (
    <HydrateClient>
      <ResourcesClient />
    </HydrateClient>
  );
}