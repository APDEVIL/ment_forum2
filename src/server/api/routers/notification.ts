import { and, desc, eq, sql } from "drizzle-orm";

import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { notifications, notificationPrefs } from "@/server/db/schema";
import {
  listNotificationsSchema,
  markNotificationReadSchema,
  updateNotificationPrefsSchema,
} from "@/lib/validators";

export const notificationRouter = createTRPCRouter({
  /**
   * Paginated list of the current user's notifications.
   * Supports unread-only filter. Ordered newest-first.
   * Used by the notification bell + the full notification page.
   */
  list: protectedProcedure
    .input(listNotificationsSchema)
    .query(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;
      const { limit, cursor, unreadOnly } = input;

      const conditions = [eq(notifications.userId, userId)];
      if (unreadOnly) conditions.push(eq(notifications.isRead, false));
      if (cursor) {
        conditions.push(
          sql`${notifications.createdAt} < (
            SELECT created_at FROM notifications WHERE id = ${cursor}
          )`,
        );
      }

      const rows = await ctx.db.query.notifications.findMany({
        where: and(...conditions),
        orderBy: desc(notifications.createdAt),
        limit: limit + 1,
      });

      const hasNextPage = rows.length > limit;
      const items = hasNextPage ? rows.slice(0, limit) : rows;

      return {
        items,
        nextCursor: hasNextPage ? items[items.length - 1]!.id : null,
      };
    }),

  /**
   * Unread count — used by the notification bell badge.
   * Lightweight: returns a single number, no rows.
   */
  getUnreadCount: protectedProcedure.query(async ({ ctx }) => {
    const [result] = await ctx.db
      .select({ count: sql<number>`COUNT(*)` })
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, ctx.session.user.id),
          eq(notifications.isRead, false),
        ),
      );

    return { count: Number(result?.count ?? 0) };
  }),

  /** Mark a single notification as read. */
  markRead: protectedProcedure
    .input(markNotificationReadSchema)
    .mutation(async ({ ctx, input }) => {
      await ctx.db
        .update(notifications)
        .set({ isRead: true })
        .where(
          and(
            eq(notifications.id, input.notificationId),
            eq(notifications.userId, ctx.session.user.id), // scoped to own notifications only
          ),
        );
      return { success: true };
    }),

  /** Mark ALL unread notifications as read in a single query. */
  markAllRead: protectedProcedure.mutation(async ({ ctx }) => {
    await ctx.db
      .update(notifications)
      .set({ isRead: true })
      .where(
        and(
          eq(notifications.userId, ctx.session.user.id),
          eq(notifications.isRead, false),
        ),
      );
    return { success: true };
  }),

  /**
   * Delete a notification permanently.
   * Scoped to own notifications — cannot delete another user's.
   */
  delete: protectedProcedure
    .input(markNotificationReadSchema) // reuses { notificationId } shape
    .mutation(async ({ ctx, input }) => {
      await ctx.db
        .delete(notifications)
        .where(
          and(
            eq(notifications.id, input.notificationId),
            eq(notifications.userId, ctx.session.user.id),
          ),
        );
      return { success: true };
    }),

  /**
   * Get the current user's notification preferences.
   * Returns defaults if no preference row exists yet.
   */
  getPrefs: protectedProcedure.query(async ({ ctx }) => {
    const prefs = await ctx.db.query.notificationPrefs.findFirst({
      where: eq(notificationPrefs.userId, ctx.session.user.id),
    });

    return (
      prefs ?? {
        commentReplies: true,
        postReactions: true,
        mentions: true,
        moderationAlerts: true,
        emailDigest: false,
      }
    );
  }),

  /**
   * Update notification preferences (upsert).
   * Partial update — only pass the fields you want to change.
   */
  updatePrefs: protectedProcedure
    .input(updateNotificationPrefsSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;

      const [updated] = await ctx.db
        .insert(notificationPrefs)
        .values({ userId, ...input })
        .onConflictDoUpdate({
          target: notificationPrefs.userId,
          set: { ...input, updatedAt: new Date() },
        })
        .returning();

      return updated;
    }),
});