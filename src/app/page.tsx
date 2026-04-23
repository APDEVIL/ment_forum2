import Link from "next/link";
import { ArrowRight, Heart, Shield, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <main className="flex min-h-screen flex-col bg-[var(--surface-0)]">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 md:px-12">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--green-400)]">
            <span className="text-sm font-bold text-[var(--text-inverse)]">M</span>
          </div>
          <span
            className="text-xl font-light text-[var(--text-primary)]"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Mend
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" asChild className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            <Link href="/sign-in">Sign in</Link>
          </Button>
          <Button asChild className="bg-[var(--green-400)] text-[var(--text-inverse)] hover:bg-[var(--green-500)]">
            <Link href="/sign-up">Get started</Link>
          </Button>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center md:py-32">
        <div className="mx-auto max-w-2xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[color-mix(in_oklch,var(--green-400)_30%,transparent)] bg-[color-mix(in_oklch,var(--green-400)_8%,transparent)] px-4 py-1.5 text-xs font-medium text-[var(--green-300)]">
            <Heart className="h-3 w-3" />
            A safe space for mental health conversations
          </div>

          <h1
            className="text-4xl font-light leading-tight text-[var(--text-primary)] md:text-6xl"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            You don't have to
            <br />
            <em>go through this alone.</em>
          </h1>

          <p className="mx-auto max-w-md text-base leading-relaxed text-[var(--text-secondary)]">
            Mend is a private, moderated forum where real people share their
            mental health journeys — and find support from a community that
            understands.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button
              asChild
              size="lg"
              className="gap-2 bg-[var(--green-400)] text-[var(--text-inverse)] hover:bg-[var(--green-500)]"
            >
              <Link href="/sign-up">
                Join the community
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-[var(--surface-5)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <Link href="/forum">Browse the forum</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Feature strip */}
      <section className="border-t border-[var(--surface-5)] bg-[var(--surface-1)]">
        <div className="mx-auto grid max-w-4xl grid-cols-1 gap-px md:grid-cols-3">
          {[
            {
              icon:  Shield,
              title: "Moderated & safe",
              body:  "Every post is reviewed. Crisis detection runs automatically. Real moderators respond to flags.",
            },
            {
              icon:  Heart,
              title: "Post anonymously",
              body:  "Share what you need to share. Your identity stays yours. Anonymity is built into every post.",
            },
            {
              icon:  Users,
              title: "Real community",
              body:  "People who've been there. Reactions that mean something. Comments that support, not judge.",
            },
          ].map(({ icon: Icon, title, body }) => (
            <div key={title} className="flex flex-col gap-3 p-8">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[color-mix(in_oklch,var(--green-400)_15%,transparent)]">
                <Icon className="h-5 w-5 text-[var(--green-400)]" />
              </div>
              <p className="font-semibold text-[var(--text-primary)]">{title}</p>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--surface-5)] px-6 py-6 text-center text-xs text-[var(--text-tertiary)]">
        <p>
          If you're in crisis, please call or text a helpline.{" "}
          <Link href="/resources" className="text-[var(--green-400)] hover:text-[var(--green-300)]">
            Find support →
          </Link>
        </p>
      </footer>
    </main>
  );
}