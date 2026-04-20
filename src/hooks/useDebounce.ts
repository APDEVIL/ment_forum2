"use client";

import { useEffect, useState } from "react";

/**
 * Delays updating the returned value until after `delay` ms have elapsed
 * since the last change to `value`.
 *
 * Primary use: search input in Navbar / forum FilterBar — prevents a tRPC
 * query firing on every keystroke.
 *
 * @example
 * const [query, setQuery] = useState("");
 * const debouncedQuery = useDebounce(query, 400);
 *
 * useEffect(() => {
 *   if (debouncedQuery.length >= 2) void refetch();
 * }, [debouncedQuery]);
 */
export function useDebounce<T>(value: T, delay = 400): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}