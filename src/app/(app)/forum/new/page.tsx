import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/server/better-auth/server";
import { PostForm } from "@/components/_components/forum/PostForm";

export const metadata: Metadata = { title: "New post" };

export default async function NewPostPage() {
  const session = await getSession();
  if (!session?.user) redirect("/sign-in");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-[var(--text-primary)]">Share your story</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          This is a safe space. Share as much or as little as you'd like.
        </p>
      </div>
      <PostForm />
    </div>
  );
}