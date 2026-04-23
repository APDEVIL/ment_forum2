"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ThemeProviderProps } from "next-themes";

/**
 * Thin re-export so we keep the "use client" boundary isolated.
 * Import this in Providers.tsx — never import next-themes directly in RSCs.
 *
 * Configured in Providers.tsx with:
 *   attribute="class"   → adds .dark / .light on <html>
 *   defaultTheme="dark" → dark-first as designed
 *   enableSystem=false  → explicit toggle only, no OS inference by default
 */
export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}