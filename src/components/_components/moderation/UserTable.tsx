"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Search, ChevronDown, ShieldAlert, ShieldOff, ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/_components/shared/UserAvatar";
import { EmptyState } from "@/components/_components/shared/EmptyState";
import { cn } from "@/utils/cn";
import { useDebounce } from "@/hooks/useDebounce";
import { ROLE_COLORS, ROLE_LABELS, type UserRole } from "@/lib/constants";
import { api, type RouterOutputs } from "@/trpc/react";
import { useIsAdmin } from "@/providers/SessionProvider";

type UserResult = RouterOutputs["user"]["searchUsers"][number];

export function UserTable() {
  const isAdmin = useIsAdmin();
  const utils   = api.useUtils();

  const [query,  setQuery]  = useState("");
  const debounced           = useDebounce(query, 400);

  // Ban dialog state
  const [banTarget,   setBanTarget]   = useState<UserResult | null>(null);
  const [banReason,   setBanReason]   = useState("");
  const [banDuration, setBanDuration] = useState<number>(24);
  const [banType,     setBanType]     = useState<"ban_temporary" | "ban_permanent">("ban_temporary");

  const { data: users, isPending } = api.user.searchUsers.useQuery(
    { query: debounced },
    { enabled: debounced.length >= 2 },
  );

  const { mutate: takeAction, isPending: isActioning } =
    api.moderation.takeAction.useMutation({
      onSuccess: async (_, vars) => {
        toast.success(`Action applied: ${vars.action.replace("_", " ")}`);
        setBanTarget(null);
        setBanReason("");
        await utils.user.searchUsers.invalidate();
      },
      onError: (err) => toast.error(err.message ?? "Action failed."),
    });

  const { mutate: updateRole } = api.moderation.updateUserRole.useMutation({
    onSuccess: async (_, vars) => {
      toast.success(`Role updated to ${vars.role}.`);
      await utils.user.searchUsers.invalidate();
    },
    onError: (err) => toast.error(err.message ?? "Couldn't update role."),
  });

  const handleBanSubmit = () => {
    if (!banTarget || !banReason.trim()) return;
    takeAction({
      targetUserId: banTarget.id,
      action:       banType,
      reason:       banReason,
      durationHours: banType === "ban_temporary" ? banDuration : undefined,
    });
  };

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]"
          aria-hidden="true"
        />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or email…"
          aria-label="Search users"
          className="border-[var(--surface-5)] bg-[var(--surface-2)] pl-9 text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus-visible:ring-[var(--green-500)]"
        />
      </div>

      {/* Results */}
      {debounced.length < 2 ? (
        <p className="py-4 text-center text-sm text-[var(--text-tertiary)]">
          Type at least 2 characters to search.
        </p>
      ) : isPending ? (
        <UserTableSkeleton />
      ) : !users || users.length === 0 ? (
        <EmptyState icon="Users" title="No users found" compact />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[var(--surface-5)]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--surface-5)] bg-[var(--surface-2)]">
                <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-tertiary)]">User</th>
                <th className="hidden px-4 py-3 text-left text-xs font-medium text-[var(--text-tertiary)] md:table-cell">Email</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-tertiary)]">Role</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-[var(--text-tertiary)]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--surface-5)] bg-[var(--surface-1)]">
              {users.map((user) => (
                <tr
                  key={user.id}
                  className="transition-colors hover:bg-[var(--surface-2)]"
                >
                  {/* Name + avatar */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <UserAvatar
                        name={user.name}
                        avatarUrl={null}
                        size="sm"
                      />
                      <span className="text-sm font-medium text-[var(--text-primary)]">
                        {user.name ?? "—"}
                      </span>
                    </div>
                  </td>

                  {/* Email */}
                  <td className="hidden px-4 py-3 md:table-cell">
                    <span className="text-xs text-[var(--text-secondary)]">
                      {user.email}
                    </span>
                  </td>

                  {/* Role badge */}
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-xs font-medium",
                      )}
                    >
                      Member
                    </span>
                  </td>

                  {/* Action menu */}
                  <td className="px-4 py-3 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        >
                          Actions
                          <ChevronDown className="h-3 w-3" aria-hidden="true" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        className="border-[var(--surface-5)] bg-[var(--surface-2)]"
                      >
                        <DropdownMenuLabel className="text-xs text-[var(--text-tertiary)]">
                          Moderation
                        </DropdownMenuLabel>

                        <DropdownMenuItem
                          className="gap-2 text-xs text-[var(--color-warning)]"
                          onClick={() =>
                            takeAction({
                              targetUserId: user.id,
                              action:       "warn",
                              reason:       "Violation of community guidelines.",
                            })
                          }
                        >
                          <ShieldAlert className="h-3.5 w-3.5" />
                          Send warning
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          className="gap-2 text-xs text-[var(--color-danger)]"
                          onClick={() => {
                            setBanTarget(user as unknown as UserResult);
                            setBanType("ban_temporary");
                          }}
                        >
                          <ShieldOff className="h-3.5 w-3.5" />
                          Temporary ban
                        </DropdownMenuItem>

                        {isAdmin && (
                          <DropdownMenuItem
                            className="gap-2 text-xs text-[var(--color-danger)]"
                            onClick={() => {
                              setBanTarget(user as unknown as UserResult);
                              setBanType("ban_permanent");
                            }}
                          >
                            <ShieldOff className="h-3.5 w-3.5" />
                            Permanent ban
                          </DropdownMenuItem>
                        )}

                        <DropdownMenuItem
                          className="gap-2 text-xs text-[var(--green-300)]"
                          onClick={() =>
                            takeAction({
                              targetUserId: user.id,
                              action:       "unban",
                              reason:       "Ban lifted by moderator.",
                            })
                          }
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Lift ban
                        </DropdownMenuItem>

                        {isAdmin && (
                          <>
                            <DropdownMenuSeparator className="bg-[var(--surface-5)]" />
                            <DropdownMenuLabel className="text-xs text-[var(--text-tertiary)]">
                              Role
                            </DropdownMenuLabel>
                            {(["user", "moderator", "admin"] as UserRole[]).map((role) => (
                              <DropdownMenuItem
                                key={role}
                                className="gap-2 text-xs text-[var(--text-secondary)]"
                                onClick={() =>
                                  updateRole({ targetUserId: user.id, role })
                                }
                              >
                                Set as {ROLE_LABELS[role]}
                              </DropdownMenuItem>
                            ))}
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Ban dialog */}
      <Dialog
        open={!!banTarget}
        onOpenChange={(open) => { if (!open) setBanTarget(null); }}
      >
        <DialogContent className="border-[var(--surface-5)] bg-[var(--surface-2)] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[var(--text-primary)]">
              {banType === "ban_permanent" ? "Permanently ban" : "Temporarily ban"}{" "}
              {banTarget?.name ?? "user"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {banType === "ban_temporary" && (
              <div className="space-y-1.5">
                <Label className="text-sm text-[var(--text-primary)]">
                  Duration (hours)
                </Label>
                <Input
                  type="number"
                  min={1}
                  max={8760}
                  value={banDuration}
                  onChange={(e) => setBanDuration(Number(e.target.value))}
                  className="border-[var(--surface-5)] bg-[var(--surface-3)] text-[var(--text-primary)]"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label className="text-sm text-[var(--text-primary)]">
                Reason <span className="text-[var(--color-danger)]">*</span>
              </Label>
              <Textarea
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
                placeholder="Describe the reason for this ban…"
                rows={3}
                className="resize-none border-[var(--surface-5)] bg-[var(--surface-3)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]"
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="ghost"
              onClick={() => setBanTarget(null)}
              className="text-[var(--text-secondary)]"
            >
              Cancel
            </Button>
            <Button
              onClick={handleBanSubmit}
              disabled={isActioning || !banReason.trim()}
              className="bg-[var(--color-danger)] text-white hover:opacity-90"
            >
              {isActioning ? "Applying…" : "Confirm ban"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────

function UserTableSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--surface-5)]">
      <div className="divide-y divide-[var(--surface-5)] bg-[var(--surface-1)]">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-3.5">
            <Skeleton className="h-8 w-8 rounded-full bg-[var(--surface-3)]" />
            <Skeleton className="h-4 w-28 bg-[var(--surface-3)]" />
            <Skeleton className="ml-auto h-4 w-36 bg-[var(--surface-3)]" />
            <Skeleton className="h-7 w-16 rounded-md bg-[var(--surface-3)]" />
          </div>
        ))}
      </div>
    </div>
  );
}