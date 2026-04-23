"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Loader2, GiftIcon, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { authClient } from "@/server/better-auth/client";

export default function SignUpPage() {
  const router = useRouter();

  const [name,        setName]        = useState("");
  const [email,       setEmail]       = useState("");
  const [password,    setPassword]    = useState("");
  const [showPass,    setShowPass]    = useState(false);
  const [pending,     setPending]     = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || password.length < 8) return;
    setPending(true);

    const { error } = await authClient.signUp.email({
      name:        name.trim(),
      email:       email.trim(),
      password,
      callbackURL: "/forum",
    });

    setPending(false);

    if (error) {
      toast.error(error.message ?? "Couldn't create account. Try again.");
      return;
    }

    toast.success("Account created! Welcome to Mend.");
    router.push("/forum");
    router.refresh();
  };

  const handleGithub = async () => {
    await authClient.signIn.social({
      provider:    "github",
      callbackURL: "/forum",
    });
  };

  const passwordStrength = (() => {
    if (!password) return null;
    if (password.length < 8)  return { label: "Too short",  color: "bg-[var(--color-danger)]",  width: "w-1/4" };
    if (password.length < 12) return { label: "Weak",       color: "bg-[var(--color-warning)]", width: "w-2/4" };
    if (!/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
      return { label: "Fair",   color: "bg-[var(--color-info)]",    width: "w-3/4" };
    }
    return { label: "Strong",   color: "bg-[var(--green-400)]",     width: "w-full" };
  })();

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
            Create your account
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Join a community that understands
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>

          {/* Name */}
          <div className="space-y-1.5">
            <Label htmlFor="name" className="text-sm text-[var(--text-primary)]">
              Display name
            </Label>
            <Input
              id="name"
              type="text"
              autoComplete="name"
              placeholder="How you'll appear to others"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={pending}
              maxLength={50}
              className="border-[var(--surface-5)] bg-[var(--surface-2)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus-visible:ring-[var(--green-500)]"
            />
          </div>

          {/* Email */}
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

          {/* Password */}
          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-sm text-[var(--text-primary)]">
              Password
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPass ? "text" : "password"}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={pending}
                minLength={8}
                className="border-[var(--surface-5)] bg-[var(--surface-2)] pr-10 text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus-visible:ring-[var(--green-500)]"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
              >
                {showPass
                  ? <EyeOff className="h-4 w-4" aria-hidden="true" />
                  : <Eye    className="h-4 w-4" aria-hidden="true" />
                }
              </button>
            </div>

            {/* Password strength bar */}
            {passwordStrength && (
              <div className="space-y-1">
                <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--surface-4)]">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${passwordStrength.color} ${passwordStrength.width}`}
                  />
                </div>
                <p className="text-xs text-[var(--text-tertiary)]">
                  {passwordStrength.label}
                </p>
              </div>
            )}
          </div>

          <Button
            type="submit"
            disabled={pending || !name.trim() || !email.trim() || password.length < 8}
            className="w-full bg-[var(--green-400)] text-[var(--text-inverse)] hover:bg-[var(--green-500)]"
          >
            {pending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                Creating account…
              </>
            ) : (
              "Create account"
            )}
          </Button>
        </form>

        {/* Terms */}
        <p className="text-center text-xs leading-relaxed text-[var(--text-tertiary)]">
          By creating an account you agree to our community guidelines.
          We never share your data with third parties.
        </p>

        {/* Sign in link */}
        <p className="text-center text-sm text-[var(--text-secondary)]">
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="font-medium text-[var(--green-400)] hover:text-[var(--green-300)] transition-colors"
          >
            Sign in
          </Link>
        </p>

      </div>
    </div>
  );
}