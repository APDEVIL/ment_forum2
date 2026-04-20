"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Persistent state backed by localStorage.
 * Falls back to `initialValue` on SSR or if the key hasn't been set yet.
 * Syncs across tabs via the `storage` event.
 *
 * @example
 * // Remember the user's preferred post sort order across sessions
 * const [sortBy, setSortBy] = useLocalStorage<"latest" | "top">(
 *   "forum:sortBy",
 *   "latest"
 * );
 *
 * @example
 * // Persist the category filter
 * const [category, setCategory] = useLocalStorage<PostCategory | null>(
 *   "forum:category",
 *   null
 * );
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
): [T, (value: T | ((prev: T) => T)) => void, () => void] {
  const readValue = useCallback((): T => {
    if (typeof window === "undefined") return initialValue;
    try {
      const item = window.localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch {
      return initialValue;
    }
  }, [key, initialValue]);

  const [storedValue, setStoredValue] = useState<T>(readValue);

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      try {
        const valueToStore =
          value instanceof Function ? value(storedValue) : value;
        setStoredValue(valueToStore);
        if (typeof window !== "undefined") {
          window.localStorage.setItem(key, JSON.stringify(valueToStore));
          // Dispatch custom event so other hook instances on the same tab update
          window.dispatchEvent(new StorageEvent("storage", { key }));
        }
      } catch {
        // localStorage quota exceeded or private mode — fail silently
      }
    },
    [key, storedValue],
  );

  /** Clear the key from localStorage and reset to initialValue. */
  const removeValue = useCallback(() => {
    try {
      window.localStorage.removeItem(key);
      setStoredValue(initialValue);
    } catch {
      // ignore
    }
  }, [key, initialValue]);

  // Sync across tabs
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === key) setStoredValue(readValue());
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [key, readValue]);

  return [storedValue, setValue, removeValue];
}