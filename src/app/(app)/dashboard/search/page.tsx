import { redirect } from "next/navigation";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Search" };

/**
 * /search?q=<query> → redirects to /forum?search=<query>
 *
 * The forum page already handles the `search` query param via PostFeed →
 * useSearchParams(). This page exists so links like /search?q=anxiety work
 * as a canonical URL entry point (from Navbar or external links).
 */
export default function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const q = searchParams.q?.trim();

  if (q && q.length >= 2) {
    redirect(`/forum?search=${encodeURIComponent(q)}`);
  }

  // No query — redirect to forum
  redirect("/forum");
}