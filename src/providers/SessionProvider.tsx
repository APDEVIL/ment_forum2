"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { authClient } from "@/server/better-auth/client";
import type { Session } from "@/server/better-auth/client";

// ─── Types ────────────────────────────────────────────────────────────────────

interface SessionContextValue {
  session: Session | null;
  isPending: boolean;
  /** Refetch the session — call after profile mutations (avatar, display name). */
  refetch: () => Promise<void>;
}

// ─── Context ──────────────────────────────────────────────────────────────────

const SessionContext = createContext<SessionContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

/**
 * Provides the current better-auth session to all client components.
 *
 * Place this inside <TRPCReactProvider> so tRPC procedures that run
 * immediately on mount already have access to session data.
 *
 * Usage in layout.tsx:
 *   <SessionProvider initialSession={await getSession()}>
 *     {children}
 *   </SessionProvider>
 *
 * The initialSession prop avoids a client-side waterfall on first paint —
 * the server already knows the session from the cookie.
 */
export function SessionProvider({
  children,
  initialSession = null,
}: {
  children: ReactNode;
  initialSession?: Session | null;
}) {
  const [session, setSession] = useState<Session | null>(initialSession);
  const [isPending, setIsPending] = useState(!initialSession);

  const fetchSession = async () => {
    try {
      setIsPending(true);
      const data = await authClient.getSession();
      setSession(data.data);
    } catch {
      setSession(null);
    } finally {
      setIsPending(false);
    }
  };

  useEffect(() => {
    // Only re-fetch on client if we didn't get a server-side initial session
    if (!initialSession) {
      void fetchSession();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <SessionContext.Provider value={{ session, isPending, refetch: fetchSession }}>
      {children}
    </SessionContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

/**
 * Returns the current session. Must be used inside <SessionProvider>.
 *
 * @example
 * const { session, isPending } = useSession();
 * if (isPending) return <Skeleton />;
 * if (!session) return <SignInPrompt />;
 */
export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error("useSession must be used inside <SessionProvider>");
  }
  return ctx;
}

/**
 * Returns only the user object from the session.
 * Returns null if unauthenticated or still loading.
 */
export function useUser() {
  const { session, isPending } = useSession();
  return { user: session?.user ?? null, isPending };
}

/**
 * Returns whether the current user has at least moderator role.
 * Reads from the userProfile.role field returned alongside the session.
 * Falls back to false if session is not yet loaded.
 */
export function useIsMod(): boolean {
  const { session } = useSession();
  if (!session?.user) return false;
  // better-auth exposes custom session fields via the session object
  // The role is attached in better-auth config via session.fields
  const role = (session.user as { role?: string }).role;
  return role === "moderator" || role === "admin";
}

/**
 * Returns whether the current user is an admin.
 */
export function useIsAdmin(): boolean {
  const { session } = useSession();
  if (!session?.user) return false;
  const role = (session.user as { role?: string }).role;
  return role === "admin";
}