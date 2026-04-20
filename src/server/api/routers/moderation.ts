import { TRPCError } from "@trpc/server";
import { and, desc, eq, isNull, sql } from "drizzle-orm";

import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import {
  comments,
  crisisFlags,
  moderationActions,
  notifications,
  posts,
  reports,
  userProfiles,
} from "@/server/db/schema";
import {
  createReportSchema,
  listReportsSchema,
  moderationActionSchema,
  reviewCrisisFlagSchema,
  updateReportStatusSchema,
  updateUserRoleSchema,
} from "@/lib/validators";

/** Resolve caller's role. Throws FORBIDDEN if not moderator+. */
async function requireMod(ctx: any) {
  const profile = await ctx.db.query.userProfiles.findFirst({
    where: eq(userProfiles.userId, ctx.session.user.id),
    columns: { role: true },
  });
  if (!profile || (profile.role !== "moderator" && profile.role !== "admin")) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Moderator access required." });
  }
  return profile.role as "moderator" | "admin";
}

export const moderationRouter = createTRPCRouter({
  // ── Reports (any user can file) ────────────────────────────────────────────

  /**
   * File a report on a post or comment.
   * Prevents duplicate reports from the same user on the same target.
   */
  createReport: protectedProcedure
    .input(createReportSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;

      const existing = await ctx.db.query.reports.findFirst({
        where: and(
          eq(reports.reporterId, userId),
          eq(reports.targetId, input.targetId),
          eq(reports.targetType, input.targetType),
        ),
        columns: { id: true },
      });

      if (existing) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "You have already reported this content.",
        });
      }

      const [report] = await ctx.db
        .insert(reports)
        .values({ reporterId: userId, ...input })
        .returning();

      // Notify all moderators about critical reports (crisis_concern)
      if (input.reason === "crisis_concern") {
        const mods = await ctx.db.query.userProfiles.findMany({
          where: sql`${userProfiles.role} IN ('moderator', 'admin')`,
          columns: { userId: true },
        });
        if (mods.length > 0) {
          await ctx.db.insert(notifications).values(
            mods.map((m) => ({
              userId: m.userId,
              type: "moderator_action" as const,
              referenceId: report!.id,
              referenceType: "report",
              message: "Crisis concern report filed — needs urgent review.",
            })),
          );
        }
      }

      return report;
    }),

  // ── Mod-only: report queue ─────────────────────────────────────────────────

  /**
   * Paginated list of reports for the mod queue.
   * Defaults to pending only. Includes reporter + target preview.
   */
  listReports: protectedProcedure
    .input(listReportsSchema)
    .query(async ({ ctx, input }) => {
      await requireMod(ctx);

      const { limit, cursor, status } = input;
      const conditions = [];

      if (status) conditions.push(eq(reports.status, status));
      else conditions.push(eq(reports.status, "pending")); // default

      if (cursor) {
        conditions.push(
          sql`${reports.createdAt} < (SELECT created_at FROM reports WHERE id = ${cursor})`,
        );
      }

      const rows = await ctx.db.query.reports.findMany({
        where: conditions.length ? and(...conditions) : undefined,
        orderBy: desc(reports.createdAt),
        limit: limit + 1,
        with: {
          reporter: { columns: { name: true, email: true } },
        },
      });

      const hasNextPage = rows.length > limit;
      const items = hasNextPage ? rows.slice(0, limit) : rows;

      return {
        items,
        nextCursor: hasNextPage ? items[items.length - 1]!.id : null,
      };
    }),

  /** Update the status of a report (reviewed / actioned / dismissed). */
  updateReportStatus: protectedProcedure
    .input(updateReportStatusSchema)
    .mutation(async ({ ctx, input }) => {
      await requireMod(ctx);

      const [updated] = await ctx.db
        .update(reports)
        .set({ status: input.status })
        .where(eq(reports.id, input.reportId))
        .returning();

      if (!updated) throw new TRPCError({ code: "NOT_FOUND" });
      return updated;
    }),

  // ── Mod-only: crisis flag queue ────────────────────────────────────────────

  /** List unreviewed crisis flags for the dedicated crisis mod panel. */
  listCrisisFlags: protectedProcedure.query(async ({ ctx }) => {
    await requireMod(ctx);

    return ctx.db.query.crisisFlags.findMany({
      where: isNull(crisisFlags.reviewedAt),
      orderBy: desc(crisisFlags.createdAt),
      with: {
        post: {
          columns: {
            id: true,
            title: true,
            content: true,
            authorId: true,
            isAnonymous: true,
            createdAt: true,
          },
        },
      },
    });
  }),

  /** Mark a crisis flag as reviewed (optionally adjust severity). */
  reviewCrisisFlag: protectedProcedure
    .input(reviewCrisisFlagSchema)
    .mutation(async ({ ctx, input }) => {
      await requireMod(ctx);

      const [updated] = await ctx.db
        .update(crisisFlags)
        .set({
          reviewedAt: new Date(),
          reviewedById: ctx.session.user.id,
          ...(input.severity ? { severity: input.severity } : {}),
        })
        .where(eq(crisisFlags.id, input.flagId))
        .returning();

      if (!updated) throw new TRPCError({ code: "NOT_FOUND" });
      return updated;
    }),

  // ── Mod-only: user actions ─────────────────────────────────────────────────

  /**
   * Take a moderation action against a user:
   * warn / remove_post / remove_comment / ban_temporary / ban_permanent / unban.
   *
   * Also handles the actual data mutation for remove_post and remove_comment
   * so the mod doesn't need to call the post/comment router separately.
   */
  takeAction: protectedProcedure
    .input(moderationActionSchema)
    .mutation(async ({ ctx, input }) => {
      const modRole = await requireMod(ctx);
      const modId = ctx.session.user.id;

      // Only admins can permanently ban
      if (input.action === "ban_permanent" && modRole !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Only admins can issue permanent bans." });
      }

      // Prevent mods from actioning other mods/admins
      const targetProfile = await ctx.db.query.userProfiles.findFirst({
        where: eq(userProfiles.userId, input.targetUserId),
        columns: { role: true },
      });
      if (
        targetProfile &&
        (targetProfile.role === "moderator" || targetProfile.role === "admin") &&
        modRole !== "admin"
      ) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Cannot action a moderator." });
      }

      // Execute the action
      if (input.action === "remove_post" && input.reportId) {
        // Find the post linked to this report and soft-delete it
        const report = await ctx.db.query.reports.findFirst({
          where: and(eq(reports.id, input.reportId), eq(reports.targetType, "post")),
          columns: { targetId: true },
        });
        if (report) {
          await ctx.db
            .update(posts)
            .set({ deletedAt: new Date() })
            .where(eq(posts.id, report.targetId));
        }
      }

      if (input.action === "remove_comment" && input.reportId) {
        const report = await ctx.db.query.reports.findFirst({
          where: and(eq(reports.id, input.reportId), eq(reports.targetType, "comment")),
          columns: { targetId: true },
        });
        if (report) {
          await ctx.db
            .update(comments)
            .set({ deletedAt: new Date() })
            .where(eq(comments.id, report.targetId));
        }
      }

      if (input.action === "ban_temporary" || input.action === "ban_permanent") {
        const banExpiresAt =
          input.action === "ban_temporary" && input.durationHours
            ? new Date(Date.now() + input.durationHours * 60 * 60 * 1000)
            : null;

        await ctx.db
          .update(userProfiles)
          .set({ isBanned: true, banExpiresAt })
          .where(eq(userProfiles.userId, input.targetUserId));

        // Notify the user
        await ctx.db.insert(notifications).values({
          userId: input.targetUserId,
          type: "moderator_action",
          referenceType: "moderation",
          message:
            input.action === "ban_permanent"
              ? "Your account has been permanently suspended."
              : `Your account has been suspended for ${input.durationHours} hour(s).`,
        });
      }

      if (input.action === "unban") {
        await ctx.db
          .update(userProfiles)
          .set({ isBanned: false, banExpiresAt: null })
          .where(eq(userProfiles.userId, input.targetUserId));

        await ctx.db.insert(notifications).values({
          userId: input.targetUserId,
          type: "moderator_action",
          referenceType: "moderation",
          message: "Your account suspension has been lifted.",
        });
      }

      if (input.action === "warn") {
        await ctx.db.insert(notifications).values({
          userId: input.targetUserId,
          type: "moderator_action",
          referenceType: "moderation",
          message: `You have received a warning: ${input.reason}`,
        });
      }

      // Log the action
      const [action] = await ctx.db
        .insert(moderationActions)
        .values({
          moderatorId: modId,
          targetUserId: input.targetUserId,
          action: input.action,
          reason: input.reason,
          reportId: input.reportId,
          duration: input.durationHours,
        })
        .returning();

      // Mark linked report as actioned
      if (input.reportId) {
        await ctx.db
          .update(reports)
          .set({ status: "actioned" })
          .where(eq(reports.id, input.reportId));
      }

      return action;
    }),

  // ── Admin-only: role management ────────────────────────────────────────────

  /**
   * Promote or demote a user's role.
   * Admin only — mods cannot promote other users to moderator.
   */
  updateUserRole: protectedProcedure
    .input(updateUserRoleSchema)
    .mutation(async ({ ctx, input }) => {
      const profile = await ctx.db.query.userProfiles.findFirst({
        where: eq(userProfiles.userId, ctx.session.user.id),
        columns: { role: true },
      });

      if (!profile || profile.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required." });
      }

      const [updated] = await ctx.db
        .update(userProfiles)
        .set({ role: input.role, updatedAt: new Date() })
        .where(eq(userProfiles.userId, input.targetUserId))
        .returning();

      if (!updated) throw new TRPCError({ code: "NOT_FOUND" });
      return updated;
    }),

  /** Get moderation action history for a specific user. Admin/mod only. */
  getUserActionHistory: protectedProcedure
    .input(import("zod").then(({ z }) => z.object({ targetUserId: z.string() })) as never)
    .query(async ({ ctx, input }: { ctx: any; input: any }) => {
      await requireMod(ctx);

      return ctx.db.query.moderationActions.findMany({
        where: eq(moderationActions.targetUserId, input.targetUserId),
        orderBy: desc(moderationActions.createdAt),
        with: {
          moderator: { columns: { name: true } },
        },
      });
    }),
});