"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { cn } from "@/utils/cn";
import { moodColor, moodHex, MOOD_LABELS } from "@/lib/constants";
import { createMoodLogSchema, type CreateMoodLogInput } from "@/lib/validators";
import { api } from "@/trpc/react";

interface MoodLogFormProps {
  /** Called after a successful submission. */
  onSuccess?: () => void;
  className?: string;
}

export function MoodLogForm({ onSuccess, className }: MoodLogFormProps) {
  const utils = api.useUtils();
  // Live preview of the slider value before submitting
  const [preview, setPreview] = useState(5);

  const form = useForm<CreateMoodLogInput>({
    resolver: zodResolver(createMoodLogSchema),
    defaultValues: { mood: 5, note: "" },
  });

  const { mutate: logMood, isPending } = api.user.logMood.useMutation({
    onSuccess: async () => {
      toast.success("Mood logged. Keep it up!");
      form.reset({ mood: 5, note: "" });
      setPreview(5);
      await utils.user.getMoodHistory.invalidate();
      await utils.user.getMyStats.invalidate();
      onSuccess?.();
    },
    onError: (err) => {
      toast.error(err.message ?? "Couldn't log mood. Try again.");
    },
  });

  const onSubmit = (values: CreateMoodLogInput) => logMood(values);

  const moodLabel  = MOOD_LABELS[preview] ?? "";
  const colorClass = moodColor(preview);

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className={cn("space-y-6", className)}
        noValidate
      >
        {/* Mood slider */}
        <FormField
          control={form.control}
          name="mood"
          render={({ field }) => (
            <FormItem className="space-y-4">
              <div className="flex items-center justify-between">
                <FormLabel className="text-sm font-medium text-[var(--text-primary)]">
                  How are you feeling right now?
                </FormLabel>
                {/* Live badge */}
                <span
                  className={cn(
                    "rounded-full px-3 py-0.5 text-sm font-semibold tabular-nums transition-colors",
                    colorClass,
                  )}
                >
                  {preview} — {moodLabel}
                </span>
              </div>

              <FormControl>
                <div className="space-y-2">
                  {/* Color track */}
                  <div className="mood-track h-1.5 w-full rounded-full" aria-hidden="true" />
                  <Slider
                    min={1}
                    max={10}
                    step={1}
                    value={[field.value]}
                    onValueChange={([v]) => {
                      field.onChange(v);
                      setPreview(v!);
                    }}
                    className="w-full"
                    aria-label="Mood level"
                    aria-valuetext={`${preview} out of 10 — ${moodLabel}`}
                    style={
                      { "--slider-thumb-color": moodHex(preview) } as React.CSSProperties
                    }
                  />
                  <div className="flex justify-between text-xs text-[var(--text-tertiary)]">
                    <span>Very low (1)</span>
                    <span>Excellent (10)</span>
                  </div>
                </div>
              </FormControl>
              <FormMessage className="text-xs text-[var(--color-danger)]" />
            </FormItem>
          )}
        />

        {/* Optional note */}
        <FormField
          control={form.control}
          name="note"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium text-[var(--text-primary)]">
                Note{" "}
                <span className="text-[var(--text-tertiary)]">(optional)</span>
              </FormLabel>
              <FormControl>
                <Textarea
                  placeholder="What's influencing how you feel today?"
                  rows={3}
                  className="resize-none border-[var(--surface-5)] bg-[var(--surface-2)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus-visible:ring-[var(--green-500)]"
                  {...field}
                />
              </FormControl>
              <FormMessage className="text-xs text-[var(--color-danger)]" />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          disabled={isPending}
          className="w-full bg-[var(--green-400)] text-[var(--text-inverse)] hover:bg-[var(--green-500)]"
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving…
            </>
          ) : (
            "Log mood"
          )}
        </Button>
      </form>
    </Form>
  );
}