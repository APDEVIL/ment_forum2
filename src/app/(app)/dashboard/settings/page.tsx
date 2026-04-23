"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { AvatarUpload } from "@/components/_components/shared/AvatarUpload";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { updateProfileSchema, type UpdateProfileInput } from "@/lib/validators";
import { LIMITS } from "@/lib/constants";
import { api } from "@/trpc/react";

export default function SettingsPage() {
  const utils = api.useUtils();

  const { data: profile, isPending: profilePending } =
    api.user.getMyProfile.useQuery();

  const { mutate: updateProfile, isPending: saving } =
    api.user.updateProfile.useMutation({
      onSuccess: async () => {
        toast.success("Profile updated.");
        await utils.user.getMyProfile.invalidate();
      },
      onError: (err) => toast.error(err.message ?? "Couldn't save changes."),
    });

  const { mutate: updatePrefs, isPending: savingPrefs } =
    api.user.updateNotificationPrefs.useMutation({
      onSuccess: async () => {
        toast.success("Notification preferences saved.");
        await utils.user.getMyProfile.invalidate();
      },
      onError: () => toast.error("Couldn't save preferences."),
    });

  const form = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    values: {
      displayName:      profile?.displayName  ?? "",
      bio:              profile?.bio          ?? "",
      defaultAnonymous: profile?.defaultAnonymous ?? false,
      journeyPublic:    profile?.journeyPublic    ?? false,
    },
  });

  const onSubmit = (values: UpdateProfileInput) => updateProfile(values);

  if (profilePending) {
    return (
      <div className="mx-auto max-w-2xl space-y-8">
        <Skeleton className="h-6 w-24 bg-[var(--surface-3)]" />
        <div className="flex justify-center">
          <Skeleton className="h-20 w-20 rounded-full bg-[var(--surface-3)]" />
        </div>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-xl bg-[var(--surface-3)]" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-10">
      <div>
        <h1 className="text-lg font-semibold text-[var(--text-primary)]">Settings</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Manage your profile and preferences.
        </p>
      </div>

      {/* Avatar */}
      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">Avatar</h2>
        <AvatarUpload
          currentAvatarUrl={profile?.avatarUrl ?? null}
          displayName={profile?.displayName ?? undefined}
        />
      </section>

      <Separator className="bg-[var(--surface-5)]" />

      {/* Profile form */}
      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">Profile</h2>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" noValidate>
            {/* Display name */}
            <FormField
              control={form.control}
              name="displayName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm text-[var(--text-primary)]">Display name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="How you appear to others"
                      maxLength={LIMITS.DISPLAY_NAME_MAX}
                      className="border-[var(--surface-5)] bg-[var(--surface-2)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus-visible:ring-[var(--green-500)]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-xs text-[var(--color-danger)]" />
                </FormItem>
              )}
            />

            {/* Bio */}
            <FormField
              control={form.control}
              name="bio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm text-[var(--text-primary)]">
                    Bio{" "}
                    <span className="text-[var(--text-tertiary)]">(optional)</span>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="A little about yourself…"
                      rows={3}
                      maxLength={LIMITS.BIO_MAX}
                      className="resize-none border-[var(--surface-5)] bg-[var(--surface-2)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus-visible:ring-[var(--green-500)]"
                      {...field}
                    />
                  </FormControl>
                  <div className="flex justify-between">
                    <FormMessage className="text-xs text-[var(--color-danger)]" />
                    <span className="ml-auto text-xs text-[var(--text-tertiary)]">
                      {(field.value ?? "").length} / {LIMITS.BIO_MAX}
                    </span>
                  </div>
                </FormItem>
              )}
            />

            {/* Toggles */}
            <FormField
              control={form.control}
              name="defaultAnonymous"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between rounded-xl border border-[var(--surface-5)] bg-[var(--surface-2)] px-4 py-3">
                    <div>
                      <FormLabel className="cursor-pointer text-sm font-medium text-[var(--text-primary)]">
                        Post anonymously by default
                      </FormLabel>
                      <p className="text-xs text-[var(--text-tertiary)]">
                        New posts and comments will default to anonymous mode.
                      </p>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value ?? false}
                        onCheckedChange={field.onChange}
                        className="data-[state=checked]:bg-[var(--green-400)]"
                      />
                    </FormControl>
                  </div>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="journeyPublic"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between rounded-xl border border-[var(--surface-5)] bg-[var(--surface-2)] px-4 py-3">
                    <div>
                      <FormLabel className="cursor-pointer text-sm font-medium text-[var(--text-primary)]">
                        Make my journey public
                      </FormLabel>
                      <p className="text-xs text-[var(--text-tertiary)]">
                        Other members can view your public profile and posts.
                      </p>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value ?? false}
                        onCheckedChange={field.onChange}
                        className="data-[state=checked]:bg-[var(--green-400)]"
                      />
                    </FormControl>
                  </div>
                </FormItem>
              )}
            />

            <Button
              type="submit"
              disabled={saving}
              className="bg-[var(--green-400)] text-[var(--text-inverse)] hover:bg-[var(--green-500)]"
            >
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving…
                </>
              ) : (
                "Save profile"
              )}
            </Button>
          </form>
        </Form>
      </section>

      <Separator className="bg-[var(--surface-5)]" />

      {/* Notification prefs */}
      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">Notifications</h2>

        <div className="space-y-3">
          {(
            [
              { key: "commentReplies",   label: "Comment replies",         desc: "When someone replies to your comment"  },
              { key: "postReactions",    label: "Post reactions",           desc: "When someone reacts to your post"      },
              { key: "mentions",         label: "Mentions",                 desc: "When someone mentions you"             },
              { key: "moderationAlerts", label: "Moderation alerts",        desc: "Warnings and account notices"          },
              { key: "emailDigest",      label: "Weekly email digest",      desc: "A weekly summary sent to your email"   },
            ] as const
          ).map(({ key, label, desc }) => (
            <div
              key={key}
              className="flex items-center justify-between rounded-xl border border-[var(--surface-5)] bg-[var(--surface-2)] px-4 py-3"
            >
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">{label}</p>
                <p className="text-xs text-[var(--text-tertiary)]">{desc}</p>
              </div>
              <Switch
                checked={(profile as any)?.notificationPrefs?.[key] ?? true}
                onCheckedChange={(v) => updatePrefs({ [key]: v })}
                disabled={savingPrefs}
                className="data-[state=checked]:bg-[var(--green-400)]"
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}