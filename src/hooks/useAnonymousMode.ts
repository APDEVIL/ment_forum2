"use client";

import { useCallback } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { api } from "@/trpc/react";

/**
 * Manages the anonymous posting preference for the current session.
 *
 * - Reads the user's `defaultAnonymous` setting from their profile (server)
 *   as the initial value on first use.
 * - Stores the user's per-session override in localStorage so it persists
 *   across page navigations without a network round-trip.
 * - `setAnonymous(true/false)` only changes the local preference — it does
 *   NOT update the profile. Profile updates go through the settings page.
 *
 * PostForm and CommentForm use this to pre-fill the AnonymousToggle.
 *
 * @example
 * const { isAnonymous, toggle, setAnonymous } = useAnonymousMode();
 *
 * <AnonymousToggle
 *   checked={isAnonymous}
 *   onCheckedChange={setAnonymous}
 * />
 */
export function useAnonymousMode() {
  // Fetch default from profile — only runs once, result is cached by RQ
  const { data: profile } = api.user.getMyProfile.useQuery(undefined, {
    staleTime: Infinity,
  });

  const [isAnonymous, setAnonymous, resetAnonymous] = useLocalStorage<boolean>(
    "mend:anonymous",
    profile?.defaultAnonymous ?? false,
  );

  const toggle = useCallback(() => {
    setAnonymous((prev) => !prev);
  }, [setAnonymous]);

  return {
    /** Current anonymous state for this session. */
    isAnonymous,
    /** Toggle anonymous on/off. */
    toggle,
    /** Explicitly set anonymous state. */
    setAnonymous,
    /** Reset to the profile default and clear localStorage override. */
    resetToDefault: resetAnonymous,
  };
}