"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { AnonymousToggle } from "@/components/_components/shared/AnonymousToggle";
import { cn } from "@/utils/cn";
import type { z } from "zod";
import { createPostSchema, type CreatePostInput } from "@/lib/validators";
import {
  POST_CATEGORIES,
  POST_CATEGORY_LABELS,
  LIMITS,
} from "@/lib/constants";
import { api } from "@/trpc/react";

interface PostFormProps {
  /** If provided, the form is in edit mode. */
  editPostId?: string;
  defaultValues?: Partial<CreatePostInput>;
}

export function PostForm({ editPostId, defaultValues }: PostFormProps) {
  const router = useRouter();
  const utils = api.useUtils();

  const { data: tags } = api.post.listTags.useQuery(undefined, {
    staleTime: 10 * 60 * 1000,
  });

  type PostFormInput = z.input<typeof createPostSchema>;

  const form = useForm<PostFormInput>({
    resolver: zodResolver(createPostSchema),
    defaultValues: {
      title: "",
      content: "",
      category: "general",
      isAnonymous: false,
      tagIds: [],
      ...defaultValues,
    },
  });

  const content = form.watch("content") ?? "";
  const selectedTagIds = form.watch("tagIds") ?? [];

  const { mutate: createPost, isPending: isCreating } =
    api.post.create.useMutation({
      onSuccess: async (post) => {
        toast.success("Post shared with the community.");
        await utils.post.list.invalidate();
        router.push(`/forum/${post.id}`);
      },
      onError: (err) => {
        toast.error(err.message ?? "Couldn't create post. Try again.");
      },
    });

  const { mutate: updatePost, isPending: isUpdating } =
    api.post.update.useMutation({
      onSuccess: async () => {
        toast.success("Post updated.");
        await utils.post.get.invalidate({ postId: editPostId! });
        router.push(`/forum/${editPostId}`);
      },
      onError: (err) => {
        toast.error(err.message ?? "Couldn't update post.");
      },
    });

  const isPending = isCreating || isUpdating;

  const onSubmit = (values: PostFormInput) => {
    const payload = { ...values, isAnonymous: values.isAnonymous ?? false } as CreatePostInput;
    if (editPostId) {
      updatePost({ postId: editPostId, ...payload } as any);
    } else {
      createPost(payload);
    }
  };

  const toggleTag = (tagId: string) => {
    const current = form.getValues("tagIds") ?? [];
    if (current.includes(tagId)) {
      form.setValue("tagIds", current.filter((id) => id !== tagId));
    } else if (current.length < LIMITS.TAGS_PER_POST) {
      form.setValue("tagIds", [...current, tagId]);
    } else {
      toast.error(`Maximum ${LIMITS.TAGS_PER_POST} tags per post.`);
    }
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="mx-auto max-w-2xl space-y-6"
        noValidate
      >
        {/* Title */}
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium text-[var(--text-primary)]">
                Title
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="What's on your mind?"
                  className="border-[var(--surface-5)] bg-[var(--surface-2)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus-visible:ring-[var(--green-500)]"
                  {...field}
                />
              </FormControl>
              <div className="flex items-center justify-between">
                <FormMessage className="text-xs text-[var(--color-danger)]" />
                <span className="ml-auto text-xs text-[var(--text-tertiary)]">
                  {field.value.length} / {LIMITS.POST_TITLE_MAX}
                </span>
              </div>
            </FormItem>
          )}
        />

        {/* Category */}
        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium text-[var(--text-primary)]">
                Category
              </FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger className="border-[var(--surface-5)] bg-[var(--surface-2)] text-[var(--text-primary)] focus:ring-[var(--green-500)]">
                    <SelectValue placeholder="Choose a category" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent className="border-[var(--surface-5)] bg-[var(--surface-2)]">
                  {POST_CATEGORIES.map((cat) => (
                    <SelectItem
                      key={cat}
                      value={cat}
                      className="text-[var(--text-primary)] focus:bg-[var(--surface-4)]"
                    >
                      {POST_CATEGORY_LABELS[cat]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage className="text-xs text-[var(--color-danger)]" />
            </FormItem>
          )}
        />

        {/* Content */}
        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium text-[var(--text-primary)]">
                Your story
              </FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Share what you're going through. This is a safe space."
                  rows={10}
                  className="resize-none border-[var(--surface-5)] bg-[var(--surface-2)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus-visible:ring-[var(--green-500)]"
                  {...field}
                />
              </FormControl>
              <div className="flex items-center justify-between">
                <FormMessage className="text-xs text-[var(--color-danger)]" />
                <span className="ml-auto text-xs text-[var(--text-tertiary)]">
                  {content.length} / {LIMITS.POST_CONTENT_MAX}
                </span>
              </div>
            </FormItem>
          )}
        />

        {/* Tags */}
        {tags && tags.length > 0 && (
          <div className="space-y-2">
            <Label className="text-sm font-medium text-[var(--text-primary)]">
              Tags{" "}
              <span className="text-[var(--text-tertiary)]">
                (up to {LIMITS.TAGS_PER_POST})
              </span>
            </Label>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => {
                const active = selectedTagIds.includes(tag.id);
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => toggleTag(tag.id)}
                    className={cn(
                      "flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition-colors",
                      active
                        ? "border-transparent text-[var(--text-primary)]"
                        : "border-[var(--surface-5)] text-[var(--text-secondary)] hover:border-[var(--surface-4)]",
                    )}
                    style={
                      active
                        ? {
                            backgroundColor: `color-mix(in oklch, ${tag.color} 20%, transparent)`,
                            borderColor: `color-mix(in oklch, ${tag.color} 50%, transparent)`,
                          }
                        : undefined
                    }
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: tag.color }}
                    />
                    {tag.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Anonymous toggle */}
        <FormField
          control={form.control}
          name="isAnonymous"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <AnonymousToggle
                  checked={field.value ?? false}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
            </FormItem>
          )}
        />

        {/* Safety notice */}
        <div className="rounded-xl border border-[var(--surface-5)] bg-[var(--surface-2)] p-4 text-xs leading-relaxed text-[var(--text-tertiary)]">
          <strong className="text-[var(--text-secondary)]">Community guidelines:</strong>{" "}
          Be kind and respectful. Do not share personal identifying information.
          If you or someone you know is in crisis, please contact a professional.
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="ghost"
            onClick={() => router.back()}
            disabled={isPending}
            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isPending}
            className="min-w-[120px] bg-[var(--green-400)] text-[var(--text-inverse)] hover:bg-[var(--green-500)]"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {editPostId ? "Saving…" : "Posting…"}
              </>
            ) : editPostId ? (
              "Save changes"
            ) : (
              "Share post"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}