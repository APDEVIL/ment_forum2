import { TRPCError } from "@trpc/server";
import { and, desc, eq, sql } from "drizzle-orm";

import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { bookmarks, notifications, posts, reactions, userProfiles } from "@/server/db/schema";
import {
  listBookmarksSchema,
  toggleBookmarkSchema,
  toggleReactionSchema,
} from "@/lib/validators";

export const reactionRouter = createTRPCRouter({
  /**
   * Toggle a reaction on a post.
   * A user can hold multiple reaction types on the same post (support + hug is valid).
   * Toggling the same type off removes it.
   * Sends a notification to the post author on first reaction.
   */
  toggle: protectedProcedure
    .input(toggleReactionSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;

      const post = await ctx.db.query.posts.findFirst({
        where: eq(posts.id, input.postId),
        columns: { authorId: true, isAnonymous: true },
      });
      if (!post) throw new TRPCError({ code: "NOT_FOUND" });

      const existing = await ctx.db.query.reactions.findFirst({
        where: and(
          eq(reactions.userId, userId),
          eq(reactions.postId, input.postId),
          eq(reactions.type, input.type),
        ),
      });

      if (existing) {
        // Remove the reaction (toggle off)
        await ctx.db.delete(reactions).where(eq(reactions.id, existing.id));
        return { active: false, type: input.type };
      }

      // Add reaction
      await ctx.db.insert(reactions).values({
        userId,
        postId: input.postId,
        type: input.type,
      });

      // Check notification prefs and notify author (skip if author reacts to own post)
      if (post.authorId !== userId) {
        const prefs = await ctx.db.query.notificationPrefs.findFirst({
          where: eq(userProfiles.userId, post.authorId),
          columns: { postReactions: true },
        });

        const shouldNotify = !prefs || prefs.postReactions !== false;

        if (shouldNotify) {
          // Only send a notification if no prior reaction notification exists
          // for this post from any user in the last 24 hours (avoid spam)
          const recentNotif = await ctx.db.query.notifications.findFirst({
            where: and(
              eq(notifications.userId, post.authorId),
              eq(notifications.type, "post_reaction"),
              eq(notifications.referenceId, input.postId),
              sql`${notifications.createdAt} > NOW() - INTERVAL '24 hours'`,
            ),
          });

          if (!recentNotif) {
            await ctx.db.insert(notifications).values({
              userId: post.authorId,
              type: "post_reaction",
              referenceId: input.postId,
              referenceType: "post",
              message: "Someone reacted to your post.",
            });
          }
        }
      }

      return { active: true, type: input.type };
    }),

  /**
   * Get the full reaction breakdown for a post.
   * Returns counts per type and the current user's active reactions.
   */
  getForPost: protectedProcedure
    .input(toggleBookmarkSchema) // reuses { postId } shape
    .query(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;

      const counts = await ctx.db
        .select({
          type: reactions.type,
          count: sql<number>`COUNT(*)`.as("count"),
        })
        .from(reactions)
        .where(eq(reactions.postId, input.postId))
        .groupBy(reactions.type);

      const myReactions = await ctx.db.query.reactions.findMany({
        where: and(eq(reactions.postId, input.postId), eq(reactions.userId, userId)),
        columns: { type: true },
      });

      return {
        counts,
        myReactions: myReactions.map((r) => r.type),
      };
    }),

  // ── Bookmarks ──────────────────────────────────────────────────────────────

  /**
   * Toggle a bookmark on a post.
   * Simple upsert/delete — no notification generated.
   */
  toggleBookmark: protectedProcedure
    .input(toggleBookmarkSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;

      const existing = await ctx.db.query.bookmarks.findFirst({
        where: and(eq(bookmarks.userId, userId), eq(bookmarks.postId, input.postId)),
      });

      if (existing) {
        await ctx.db
          .delete(bookmarks)
          .where(and(eq(bookmarks.userId, userId), eq(bookmarks.postId, input.postId)));
        return { bookmarked: false };
      }

      await ctx.db.insert(bookmarks).values({ userId, postId: input.postId });
      return { bookmarked: true };
    }),

  /**
   * List the current user's bookmarked posts with pagination.
   * Returns full post preview rows.
   */
  listBookmarks: protectedProcedure
    .input(listBookmarksSchema)
    .query(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;
      const { limit, cursor } = input;

      const rows = await ctx.db.query.bookmarks.findMany({
        where: cursor
          ? and(
              eq(bookmarks.userId, userId),
              sql`${bookmarks.createdAt} < (SELECT created_at FROM bookmarks WHERE user_id = ${userId} AND post_id = ${cursor})`,
            )
          : eq(bookmarks.userId, userId),
        orderBy: desc(bookmarks.createdAt),
        limit: limit + 1,
        with: {
          post: {
            with: { postTags: { with: { tag: true } } },
          },
        },
      });

      const hasNextPage = rows.length > limit;
      const items = hasNextPage ? rows.slice(0, limit) : rows;

      return {
        items: items.map((b) => ({
          bookmarkedAt: b.createdAt,
          post: {
            ...b.post,
            authorId: b.post.isAnonymous ? null : b.post.authorId,
            tags: b.post.postTags.map((pt) => pt.tag),
          },
        })),
        nextCursor: hasNextPage ? items[items.length - 1]!.postId : null,
      };
    }),
});