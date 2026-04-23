"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { cn } from "@/utils/cn";
import {
  ANXIETY_COLORS,
  ANXIETY_LABELS,
  ANXIETY_TRIGGERS,
  ANXIETY_TRIGGER_LABELS,
  type AnxietyTrigger,
} from "@/lib/constants";
import {
  createAnxietyCheckinSchema,
  type CreateAnxietyCheckinInput,
} from "@/lib/validators";
import { api } from "@/trpc/react";

interface AnxietyFormProps {
  onSuccess?: () => void;
  className?: string;
}

export function AnxietyForm({ onSuccess, className }: AnxietyFormProps) {
  const utils = api.useUtils();
  const [selectedLevel, setSelectedLevel] = useState<number>(1);

  const form = useForm<CreateAnxietyCheckinInput>({
    resolver: zodResolver(createAnxietyCheckinSchema),
    defaultValues: {
      level:           1,
      triggers:        [],
      physicalSymptoms:"",
      copingUsed:      "",
    },
  });

  const selectedTriggers = form.watch("triggers") as AnxietyTrigger[];

  const { mutate: logCheckin, isPending } = api.user.logAnxietyCheckin.useMutation({
    onSuccess: async () => {
      toast.success("Check-in saved.");
      form.reset({ level: 1, triggers: [], physicalSymptoms: "", copingUsed: "" });
      setSelectedLevel(1);
      await utils.user.getAnxietyHistory.invalidate();
      await utils.user.getMyStats.invalidate();
      onSuccess?.();
    },
    onError: (err) => {
      toast.error(err.message ?? "Couldn't save check-in.");
    },
  });

  const onSubmit = (values: CreateAnxietyCheckinInput) => logCheckin(values);

  const toggleTrigger = (trigger: AnxietyTrigger) => {
    const current = form.getValues("triggers") as AnxietyTrigger[];
    if (current.includes(trigger)) {
      form.setValue("triggers", current.filter((t) => t !== trigger));
    } else if (current.length < 5) {
      form.setValue("triggers", [...current, trigger]);
    } else {
      toast.error("Select up to 5 triggers.");
    }
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className={cn("space-y-6", className)}
        noValidate
      >
        {/* Anxiety level — 5 visual buttons */}
        <FormField
          control={form.control}
          name="level"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium text-[var(--text-primary)]">
                Anxiety level right now
              </FormLabel>
              <FormControl>
                <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Anxiety level">
                  {([1, 2, 3, 4, 5] as const).map((lvl) => {
                    const active  = field.value === lvl;
                    const hex     = ANXIETY_COLORS[lvl]!;
                    const label   = ANXIETY_LABELS[lvl]!;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        aria-label={`Level ${lvl}: ${label}`}
                        onClick={() => {
                          field.onChange(lvl);
                          setSelectedLevel(lvl);
                        }}
                        className={cn(
                          "flex flex-col items-center gap-1.5 rounded-xl border py-3 text-xs font-medium transition-all",
                          active
                            ? "border-transparent scale-[1.04]"
                            : "border-[var(--surface-5)] bg-transparent text-[var(--text-tertiary)] hover:border-[var(--surface-4)]",
                        )}
                        style={
                          active
                            ? {
                                backgroundColor: `color-mix(in oklch, ${hex} 18%, transparent)`,
                                borderColor:     `color-mix(in oklch, ${hex} 45%, transparent)`,
                                color:           `color-mix(in oklch, ${hex} 85%, var(--text-primary))`,
                              }
                            : undefined
                        }
                      >
                        <span className="text-lg font-bold tabular-nums" aria-hidden="true">
                          {lvl}
                        </span>
                        <span className="hidden text-center leading-tight sm:block">
                          {label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </FormControl>
              {/* Level description */}
              <p className="text-center text-xs text-[var(--text-secondary)]">
                {ANXIETY_LABELS[selectedLevel]}
              </p>
              <FormMessage className="text-xs text-[var(--color-danger)]" />
            </FormItem>
          )}
        />

        {/* Trigger pills */}
        <FormField
          control={form.control}
          name="triggers"
          render={() => (
            <FormItem>
              <FormLabel className="text-sm font-medium text-[var(--text-primary)]">
                What triggered it?{" "}
                <span className="text-[var(--text-tertiary)]">
                  (up to 5, optional)
                </span>
              </FormLabel>
              <FormControl>
                <div className="flex flex-wrap gap-2">
                  {ANXIETY_TRIGGERS.map((trigger) => {
                    const active = selectedTriggers.includes(trigger);
                    return (
                      <button
                        key={trigger}
                        type="button"
                        onClick={() => toggleTrigger(trigger)}
                        aria-pressed={active}
                        className={cn(
                          "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                          active
                            ? "border-[color-mix(in_oklch,var(--green-400)_45%,transparent)] bg-[color-mix(in_oklch,var(--green-400)_15%,transparent)] text-[var(--green-300)]"
                            : "border-[var(--surface-5)] text-[var(--text-secondary)] hover:border-[var(--surface-4)] hover:text-[var(--text-primary)]",
                        )}
                      >
                        {ANXIETY_TRIGGER_LABELS[trigger]}
                      </button>
                    );
                  })}
                </div>
              </FormControl>
              <FormMessage className="text-xs text-[var(--color-danger)]" />
            </FormItem>
          )}
        />

        {/* Physical symptoms */}
        <FormField
          control={form.control}
          name="physicalSymptoms"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium text-[var(--text-primary)]">
                Physical symptoms{" "}
                <span className="text-[var(--text-tertiary)]">(optional)</span>
              </FormLabel>
              <FormControl>
                <Textarea
                  placeholder="e.g. racing heart, tightness in chest, difficulty breathing…"
                  rows={2}
                  className="resize-none border-[var(--surface-5)] bg-[var(--surface-2)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus-visible:ring-[var(--green-500)]"
                  {...field}
                />
              </FormControl>
              <FormMessage className="text-xs text-[var(--color-danger)]" />
            </FormItem>
          )}
        />

        {/* Coping strategies used */}
        <FormField
          control={form.control}
          name="copingUsed"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium text-[var(--text-primary)]">
                Coping strategies used{" "}
                <span className="text-[var(--text-tertiary)]">(optional)</span>
              </FormLabel>
              <FormControl>
                <Textarea
                  placeholder="e.g. deep breathing, walked outside, called a friend…"
                  rows={2}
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
            "Save check-in"
          )}
        </Button>
      </form>
    </Form>
  );
}