import { TRPCError } from "@trpc/server";
import { and, desc, eq, gte, sql } from "drizzle-orm";
import { z } from "zod";

import { createTRPCRouter, protectedProcedure, publicProcedure } from "@/server/api/trpc";
import {
  anxietyCheckins,
  moodLogs,
  notificationPrefs,
  posts,
  userProfiles,
  users,
} from "@/server/db/schema";
import {
  createAnxietyCheckinSchema,
  createMoodLogSchema,
  moodHistorySchema,
  updateNotificationPrefsSchema,
  updateProfileSchema,
} from "@/lib/validators";

export const userRouter = createTRPCRouter({
  // ── Public ─────────────────────────────────────────────────────────────────

  /**
   * Get a public profile by userId.
   * Omits sensitive fields; only returns journeyPublic posts if flag is set.
   */
  getProfile: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ ctx, input }) => {
      const profile = await ctx.db.query.userProfiles.findFirst({
        where: eq(userProfiles.userId, input.userId),
        with: { user: { columns: { name: true, image: true } } },
      });

      if (!profile) throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });

      return {
        displayName: profile.displayName ?? profile.user.name,
        bio: profile.bio,
        avatarUrl: profile.avatarUrl ?? profile.user.image,
        role: profile.role,
        joinedAt: profile.createdAt,
        journeyPublic: profile.journeyPublic,
      };
    }),

  // ── Protected ──────────────────────────────────────────────────────────────

  /**
   * Get the authenticated user's full profile + prefs.
   * Used to populate account settings and dashboard.
   */
  getMyProfile: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.session.user.id;

    const profile = await ctx.db.query.userProfiles.findFirst({
      where: eq(userProfiles.userId, userId),
      with: { user: { columns: { email: true, name: true, image: true } } },
    });

    // Auto-create profile row if it doesn't exist yet (first sign-in)
    if (!profile) {
      const [created] = await ctx.db
        .insert(userProfiles)
        .values({ userId })
        .returning();
      return { ...created, email: ctx.session.user.email };
    }

    const prefs = await ctx.db.query.notificationPrefs.findFirst({
      where: eq(notificationPrefs.userId, userId),
    });

    return {
      ...profile,
      email: profile.user.email,
      notificationPrefs: prefs ?? null,
    };
  }),

  /** Update display name, bio, avatar, anonymous preference, etc. */
  updateProfile: protectedProcedure
    .input(updateProfileSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;

      const [updated] = await ctx.db
        .insert(userProfiles)
        .values({ userId, ...input })
        .onConflictDoUpdate({
          target: userProfiles.userId,
          set: { ...input, updatedAt: new Date() },
        })
        .returning();

      return updated;
    }),

  /** Update notification preferences (upsert). */
  updateNotificationPrefs: protectedProcedure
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

  // ── Mood logs ──────────────────────────────────────────────────────────────

  /** Log today's mood (1–10). One entry per call; no unique-per-day enforcement
   *  at DB level — the UI controls frequency. */
  logMood: protectedProcedure
    .input(createMoodLogSchema)
    .mutation(async ({ ctx, input }) => {
      const [entry] = await ctx.db
        .insert(moodLogs)
        .values({ userId: ctx.session.user.id, ...input })
        .returning();
      return entry;
    }),

  /**
   * Mood history for the dashboard chart.
   * Returns daily average mood for the requested window.
   */
  getMoodHistory: protectedProcedure
    .input(moodHistorySchema)
    .query(async ({ ctx, input }) => {
      const since = new Date();
      since.setDate(since.getDate() - input.days);

      const rows = await ctx.db
        .select({
          date: sql<string>`DATE(${moodLogs.createdAt})`.as("date"),
          avgMood: sql<number>`ROUND(AVG(${moodLogs.mood}), 1)`.as("avg_mood"),
          count: sql<number>`COUNT(*)`.as("count"),
        })
        .from(moodLogs)
        .where(
          and(
            eq(moodLogs.userId, ctx.session.user.id),
            gte(moodLogs.createdAt, since),
          ),
        )
        .groupBy(sql`DATE(${moodLogs.createdAt})`)
        .orderBy(sql`DATE(${moodLogs.createdAt})`);

      return rows;
    }),

  // ── Anxiety check-ins ──────────────────────────────────────────────────────

  /** Submit an anxiety check-in with severity level + triggers. */
  logAnxietyCheckin: protectedProcedure
    .input(createAnxietyCheckinSchema)
    .mutation(async ({ ctx, input }) => {
      const [entry] = await ctx.db
        .insert(anxietyCheckins)
        .values({ userId: ctx.session.user.id, ...input })
        .returning();
      return entry;
    }),

  /**
   * Recent anxiety check-ins for the personal dashboard.
   * Also returns trigger frequency breakdown for the insight panel.
   */
  getAnxietyHistory: protectedProcedure
    .input(z.object({ limit: z.number().int().min(1).max(90).default(30) }))
    .query(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;

      const entries = await ctx.db.query.anxietyCheckins.findMany({
        where: eq(anxietyCheckins.userId, userId),
        orderBy: desc(anxietyCheckins.createdAt),
        limit: input.limit,
      });

      // Build trigger frequency map client-side from returned rows
      // (avoids complex Postgres array-unnest query)
      return entries;
    }),

  // ── Activity summary (for dashboard header) ────────────────────────────────

  /**
   * Quick stats: total posts, total comments, streak days.
   * Used in the personal dashboard header card.
   */
  getMyStats: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.session.user.id;

    const [postCount] = await ctx.db
      .select({ count: sql<number>`COUNT(*)` })
      .from(posts)
      .where(and(eq(posts.authorId, userId), sql`${posts.deletedAt} IS NULL`));

    const [moodCount] = await ctx.db
      .select({ count: sql<number>`COUNT(*)` })
      .from(moodLogs)
      .where(eq(moodLogs.userId, userId));

    // Streak: consecutive days with at least one mood log
    const streakRows = await ctx.db
      .select({ date: sql<string>`DATE(${moodLogs.createdAt})` })
      .from(moodLogs)
      .where(eq(moodLogs.userId, userId))
      .groupBy(sql`DATE(${moodLogs.createdAt})`)
      .orderBy(desc(sql`DATE(${moodLogs.createdAt})`))
      .limit(90);

    let streak = 0;
    const today = new Date().toISOString().split("T")[0]!;
    let expected = today;

    for (const row of streakRows) {
      if (row.date === expected) {
        streak++;
        const d = new Date(expected);
        d.setDate(d.getDate() - 1);
        expected = d.toISOString().split("T")[0]!;
      } else {
        break;
      }
    }

    return {
      totalPosts: Number(postCount?.count ?? 0),
      totalMoodLogs: Number(moodCount?.count ?? 0),
      currentStreak: streak,
    };
  }),

  // ── Search users (mod/admin) ───────────────────────────────────────────────

  /**
   * Search users by email or display name.
   * Moderator+ only — used in the mod panel.
   */
  searchUsers: protectedProcedure
    .input(z.object({ query: z.string().min(2).max(100) }))
    .query(async ({ ctx, input }) => {
      const profile = await ctx.db.query.userProfiles.findFirst({
        where: eq(userProfiles.userId, ctx.session.user.id),
      });

      if (!profile || (profile.role !== "moderator" && profile.role !== "admin")) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const q = `%${input.query.toLowerCase()}%`;

      return ctx.db.query.users.findMany({
        where: sql`LOWER(${users.email}) LIKE ${q} OR LOWER(${users.name}) LIKE ${q}`,
        columns: { id: true, email: true, name: true },
        limit: 20,
      });
    }),
});