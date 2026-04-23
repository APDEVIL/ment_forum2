"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Loader2, GiftIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { authClient } from "@/server/better-auth/client";
import { cn } from "@/utils/cn";

export default function SignInPage() {
  const router = useRouter();

  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [pending,  setPending]  = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setPending(true);

    const { error } = await authClient.signIn.email({
      email,
      password,
      callbackURL: "/forum",
    });

    setPending(false);

    if (error) {
      toast.error(error.message ?? "Sign-in failed. Check your credentials.");
      return;
    }

    router.push("/forum");
    router.refresh();
  };

  const handleGithub = async () => {
    await authClient.signIn.social({
      provider:    "github",
      callbackURL: "/forum",
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--surface-0)] px-4 py-12">
      <div className="w-full max-w-sm space-y-8">

        {/* Logo */}
        <div className="text-center">
          <Link href="/" className="inline-flex flex-col items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--green-400)]">
              <span
                className="text-xl font-bold text-[var(--text-inverse)]"
                style={{ fontFamily: "var(--font-serif)" }}
                aria-hidden="true"
              >
                M
              </span>
            </div>
            <span
              className="text-2xl font-light text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Mend
            </span>
          </Link>

          <h1 className="mt-4 text-lg font-semibold text-[var(--text-primary)]">
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Sign in to your account to continue
          </p>
        </div>

        {/* GitHub OAuth */}
        <Button
          type="button"
          variant="outline"
          className="w-full gap-2 border-[var(--surface-5)] bg-[var(--surface-2)] text-[var(--text-primary)] hover:bg-[var(--surface-3)]"
          onClick={handleGithub}
          disabled={pending}
        >
          <GiftIcon className="h-4 w-4" aria-hidden="true" />
          Continue with GitHub
        </Button>

        {/* Divider */}
        <div className="flex items-center gap-3">
          <Separator className="flex-1 bg-[var(--surface-5)]" />
          <span className="text-xs text-[var(--text-tertiary)]">or</span>
          <Separator className="flex-1 bg-[var(--surface-5)]" />
        </div>

        {/* Email / password form */}
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-sm text-[var(--text-primary)]">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={pending}
              className="border-[var(--surface-5)] bg-[var(--surface-2)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus-visible:ring-[var(--green-500)]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-sm text-[var(--text-primary)]">
                Password
              </Label>
              <span className="text-xs text-[var(--text-tertiary)]">
                Forgot password? Contact support.
              </span>
            </div>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={pending}
              className="border-[var(--surface-5)] bg-[var(--surface-2)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus-visible:ring-[var(--green-500)]"
            />
          </div>

          <Button
            type="submit"
            disabled={pending || !email.trim() || !password}
            className="w-full bg-[var(--green-400)] text-[var(--text-inverse)] hover:bg-[var(--green-500)]"
          >
            {pending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                Signing in…
              </>
            ) : (
              "Sign in"
            )}
          </Button>
        </form>

        {/* Sign up link */}
        <p className="text-center text-sm text-[var(--text-secondary)]">
          Don&apos;t have an account?{" "}
          <Link
            href="/sign-up"
            className="font-medium text-[var(--green-400)] hover:text-[var(--green-300)] transition-colors"
          >
            Sign up
          </Link>
        </p>

        {/* Crisis notice */}
        <p className="text-center text-xs leading-relaxed text-[var(--text-tertiary)]">
          If you&apos;re in crisis, please visit our{" "}
          <Link href="/resources" className="text-[var(--green-400)] hover:text-[var(--green-300)]">
            resources page
          </Link>{" "}
          for immediate support.
        </p>

      </div>
    </div>
  );
}