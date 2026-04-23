"use client";

import { EyeOff, Eye } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { cn } from "@/utils/cn";

interface AnonymousToggleProps {
  checked:           boolean;
  onCheckedChange:   (v: boolean) => void;
  /**
   * Compact mode — just the switch + label, no description text.
   * Used inside CommentForm where space is tight.
   */
  compact?:          boolean;
  disabled?:         boolean;
  className?:        string;
}

export function AnonymousToggle({
  checked,
  onCheckedChange,
  compact = false,
  disabled = false,
  className,
}: AnonymousToggleProps) {
  const id = "anonymous-toggle";

  if (compact) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <Switch
          id={id}
          checked={checked}
          onCheckedChange={onCheckedChange}
          disabled={disabled}
          className={cn(
            "data-[state=checked]:bg-[var(--surface-5)]",
            "focus-visible:ring-[var(--ring)]",
          )}
          aria-describedby={`${id}-desc`}
        />
        <Label
          htmlFor={id}
          className={cn(
            "flex cursor-pointer select-none items-center gap-1.5 text-xs font-medium transition-colors",
            checked
              ? "text-[var(--text-secondary)]"
              : "text-[var(--text-tertiary)]",
          )}
        >
          {checked ? (
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          Post anonymously
        </Label>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4 rounded-xl border p-4 transition-colors",
        checked
          ? "border-[var(--surface-5)] bg-[var(--surface-2)]"
          : "border-[var(--surface-5)] bg-transparent",
        className,
      )}
    >
      <div className="space-y-1">
        <Label
          htmlFor={id}
          className={cn(
            "flex cursor-pointer select-none items-center gap-2 text-sm font-medium transition-colors",
            checked ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)]",
          )}
        >
          {checked ? (
            <EyeOff className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          Post anonymously
        </Label>
        <p
          id={`${id}-desc`}
          className="text-xs leading-relaxed text-[var(--text-tertiary)]"
        >
          {checked
            ? "Your name and avatar will be hidden. Moderators can still see your identity for safety purposes."
            : "Your display name and avatar will be visible to other members."}
        </p>
      </div>

      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        className="mt-0.5 shrink-0 data-[state=checked]:bg-[var(--surface-5)] focus-visible:ring-[var(--ring)]"
        aria-describedby={`${id}-desc`}
      />
    </div>
  );
}