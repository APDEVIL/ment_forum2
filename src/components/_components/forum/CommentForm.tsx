"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { AnonymousToggle } from "@/components/_components/shared/AnonymousToggle";
import { UserAvatar } from "@/components/_components/shared/UserAvatar";
import { useAnonymousMode } from "@/hooks/useAnonymousMode";
import { useUser } from "@/providers/SessionProvider";
import { createCommentSchema, type CreateCommentInput } from "@/lib/validators";
import { LIMITS } from "@/lib/constants";
import { api } from "@/trpc/react";
import { cn } from "@/utils/cn";
import Link from "next/link";
import type { z } from "zod";

interface CommentFormProps {
  postId: string;
  /** Set when replying to a specific comment. */
  parentId?: string;
  /** Display name of the person being replied to — shown in the reply chip. */
  replyingToName?: string;
  /** Called when the reply is submitted or the cancel button is clicked. */
  onDone?: () => void;
  className?: string;
}

export function CommentForm({
  postId,
  parentId,
  replyingToName,
  onDone,
  className,
}: CommentFormProps) {
  const { user } = useUser();
  const { isAnonymous, setAnonymous } = useAnonymousMode();
  const utils = api.useUtils();

  type CommentFormInput = z.input<typeof createCommentSchema>;

  const form = useForm<CommentFormInput>({
    resolver: zodResolver(createCommentSchema),
    defaultValues: {
      postId,
      parentId,
      content: "",
      isAnonymous: isAnonymous ?? false,
    },
  });

  const content = form.watch("content") ?? "";

  const { mutate: createComment, isPending } = api.comment.create.useMutation({
    onSuccess: async () => {
      form.reset({ postId, parentId, content: "", isAnonymous });
      toast.success(parentId ? "Reply posted." : "Comment posted.");
      await utils.comment.list.invalidate({ postId });
      if (parentId) await utils.comment.getReplies.invalidate();
      onDone?.();
    },
    onError: (err) => {
      toast.error(err.message ?? "Couldn't post comment. Try again.");
    },
  });

  const onSubmit = (values: CommentFormInput) => {
    createComment({ ...values, isAnonymous: values.isAnonymous ?? false } as CreateCommentInput);
  };

  // Not signed in — prompt
  if (!user) {
    return (
      <div className={cn("rounded-xl border border-[var(--surface-5)] bg-[var(--surface-2)] p-4 text-center", className)}>
        <p className="text-sm text-[var(--text-secondary)]">
          <Link href="/sign-in" className="font-medium text-[var(--green-300)] hover:text-[var(--green-200)]">
            Sign in
          </Link>{" "}
          to join the conversation.
        </p>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className={cn("space-y-3", className)}
        noValidate
      >
        {/* Reply chip */}
        {replyingToName && (
          <div className="flex items-center gap-2 rounded-lg bg-[var(--surface-3)] px-3 py-1.5 text-xs text-[var(--text-secondary)]">
            <span>
              Replying to{" "}
              <strong className="text-[var(--text-primary)]">
                {replyingToName}
              </strong>
            </span>
            <button
              type="button"
              onClick={onDone}
              className="ml-auto text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
              aria-label="Cancel reply"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Avatar + textarea row */}
        <div className="flex gap-3">
          <UserAvatar
            name={isAnonymous ? null : (user.name ?? null)}
            avatarUrl={isAnonymous ? null : null}
            size="sm"
            isAnonymous={isAnonymous}
            className="mt-1 shrink-0"
          />

          <div className="flex-1 space-y-2">
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Textarea
                      placeholder={
                        parentId
                          ? "Write a reply…"
                          : "Share your thoughts, support, or experiences…"
                      }
                      rows={parentId ? 3 : 4}
                      className="resize-none border-[var(--surface-5)] bg-[var(--surface-2)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus-visible:ring-[var(--green-500)]"
                      {...field}
                    />
                  </FormControl>
                  <div className="flex items-center justify-between">
                    <FormMessage className="text-xs text-[var(--color-danger)]" />
                    <span className="ml-auto text-xs text-[var(--text-tertiary)]">
                      {content.length} / {LIMITS.COMMENT_CONTENT_MAX}
                    </span>
                  </div>
                </FormItem>
              )}
            />

            {/* Bottom row: anon toggle + buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <FormField
                control={form.control}
                name="isAnonymous"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <AnonymousToggle
                        checked={field.value ?? false}
                        onCheckedChange={(v) => {
                          field.onChange(v);
                          setAnonymous(v);
                        }}
                        compact
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <div className="flex items-center gap-2">
                {(parentId || onDone) && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={onDone}
                    disabled={isPending}
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    Cancel
                  </Button>
                )}
                <Button
                  type="submit"
                  size="sm"
                  disabled={isPending || content.trim().length < 2}
                  className="bg-[var(--green-400)] text-[var(--text-inverse)] hover:bg-[var(--green-500)]"
                >
                  {isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : parentId ? (
                    "Reply"
                  ) : (
                    "Comment"
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </Form>
  );
}