import { getSession } from "@/server/better-auth/server";
import { SessionProvider } from "@/providers/SessionProvider";
import { AppShell } from "@/components/_components/layout/AppShell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  // Fetch session server-side so client gets it without a round-trip
  const session = await getSession();

  return (
    <SessionProvider initialSession={session}>
      <AppShell>{children}</AppShell>
    </SessionProvider>
  );
}