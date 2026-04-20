import { TRPCError } from "@trpc/server";
import { and, asc, desc, eq, isNull, sql } from "drizzle-orm";

import { createTRPCRouter, protectedProcedure, publicProcedure } from "@/server/api/trpc";
import {
  commentVotes,
  comments,
  notifications,
  posts,
  userProfiles,
} from "@/server/db/schema";
import {
  createCommentSchema,
  deleteCommentSchema,
  listCommentsSchema,
  updateCommentSchema,
  voteCommentSchema,
} from "@/lib/validators";

export const commentRouter = createTRPCRouter({
  // ── Public ─────────────────────────────────────────────────────────────────

  /**
   * List comments for a post — top-level only, ordered oldest-first.
   * Each comment also carries its reply count. Replies are fetched separately
   * via getReplies to keep the initial page load lean.
   */
  list: publicProcedure
    .input(listCommentsSchema)
    .query(async ({ ctx, input }) => {
      const { postId, limit, offset } = input;

      // Verify post exists and is not deleted
      const post = await ctx.db.query.posts.findFirst({
        where: and(eq(posts.id, postId), isNull(posts.deletedAt)),
        columns: { id: true, isLocked: true },
      });
      if (!post) throw new TRPCError({ code: "NOT_FOUND", message: "Post not found" });

      const rows = await ctx.db
        .select({
          id: comments.id,
          postId: comments.postId,
          authorId: comments.authorId,
          parentId: comments.parentId,
          content: comments.content,
          isAnonymous: comments.isAnonymous,
          deletedAt: comments.deletedAt,
          createdAt: comments.createdAt,
          updatedAt: comments.updatedAt,
          voteScore: sql<number>`
            COALESCE(SUM(${commentVotes.value}), 0)
          `.as("vote_score"),
          replyCount: sql<number>`
            (SELECT COUNT(*) FROM comments r WHERE r.parent_id = ${comments.id} AND r.deleted_at IS NULL)
          `.as("reply_count"),
        })
        .from(comments)
        .leftJoin(commentVotes, eq(commentVotes.commentId, comments.id))
        .where(and(eq(comments.postId, postId), isNull(comments.parentId)))
        .groupBy(comments.id)
        .orderBy(asc(comments.createdAt))
        .limit(limit)
        .offset(offset);

      // Hydrate author profiles (batch, not N+1)
      const authorIds = [...new Set(rows.filter((r) => !r.isAnonymous).map((r) => r.authorId))];
      const profiles =
        authorIds.length > 0
          ? await ctx.db.query.userProfiles.findMany({
              where: sql`${userProfiles.userId} = ANY(${authorIds})`,
              columns: { userId: true, displayName: true, avatarUrl: true, role: true },
            })
          : [];
      const profileMap = Object.fromEntries(profiles.map((p) => [p.userId, p]));

      // If the requester is logged in, attach their own votes
      let myVotes: Record<string, number> = {};
      if (ctx.session?.user) {
        const commentIds = rows.map((r) => r.id);
        if (commentIds.length > 0) {
          const votes = await ctx.db.query.commentVotes.findMany({
            where: and(
              eq(commentVotes.userId, ctx.session.user.id),
              sql`${commentVotes.commentId} = ANY(${commentIds})`,
            ),
          });
          myVotes = Object.fromEntries(votes.map((v) => [v.commentId, v.value]));
        }
      }

      return {
        isLocked: post.isLocked,
        items: rows.map((c) => ({
          ...c,
          // Replace deleted comment content with placeholder
          content: c.deletedAt ? "[This comment has been removed]" : c.content,
          authorId: c.isAnonymous ? null : c.authorId,
          author:
            c.isAnonymous || c.deletedAt
              ? null
              : (profileMap[c.authorId] ?? null),
          myVote: myVotes[c.id] ?? 0,
        })),
      };
    }),

  /**
   * Get threaded replies for a specific comment.
   * Called lazily when the user expands "View X replies".
   */
  getReplies: publicProcedure
    .input(
      import("zod").then(({ z }) =>
        z.object({ commentId: z.string().uuid(), limit: z.number().int().max(50).default(20) }),
      ) as never,
    )
    .query(async ({ ctx, input }: { ctx: any; input: any }) => {
      const rows = await ctx.db
        .select({
          id: comments.id,
          authorId: comments.authorId,
          content: comments.content,
          isAnonymous: comments.isAnonymous,
          deletedAt: comments.deletedAt,
          createdAt: comments.createdAt,
          voteScore: sql<number>`COALESCE(SUM(${commentVotes.value}), 0)`.as("vote_score"),
        })
        .from(comments)
        .leftJoin(commentVotes, eq(commentVotes.commentId, comments.id))
        .where(eq(comments.parentId, input.commentId))
        .groupBy(comments.id)
        .orderBy(asc(comments.createdAt))
        .limit(input.limit);

      const authorIds = [...new Set(rows.filter((r: { isAnonymous: any; }) => !r.isAnonymous).map((r: { authorId: any; }) => r.authorId))];
      const profiles =
        authorIds.length > 0
          ? await ctx.db.query.userProfiles.findMany({
              where: sql`${userProfiles.userId} = ANY(${authorIds})`,
              columns: { userId: true, displayName: true, avatarUrl: true, role: true },
            })
          : [];
      const profileMap = Object.fromEntries(profiles.map((p: { userId: any; }) => [p.userId, p]));

      return rows.map((c: { deletedAt: any; content: any; isAnonymous: any; authorId: string | number; }) => ({
        ...c,
        content: c.deletedAt ? "[This comment has been removed]" : c.content,
        authorId: c.isAnonymous ? null : c.authorId,
        author: c.isAnonymous || c.deletedAt ? null : (profileMap[c.authorId] ?? null),
      }));
    }),

  // ── Protected ──────────────────────────────────────────────────────────────

  /**
   * Add a comment or reply.
   * Sends a notification to the post author (or parent comment author).
   * Respects the post's isLocked flag.
   */
  create: protectedProcedure
    .input(createCommentSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;

      // Check banned
      const profile = await ctx.db.query.userProfiles.findFirst({
        where: eq(userProfiles.userId, userId),
        columns: { isBanned: true, banExpiresAt: true },
      });
      if (profile?.isBanned && (!profile.banExpiresAt || profile.banExpiresAt > new Date())) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Your account is currently suspended." });
      }

      // Check post exists and is not locked
      const post = await ctx.db.query.posts.findFirst({
        where: and(eq(posts.id, input.postId), isNull(posts.deletedAt)),
        columns: { authorId: true, isLocked: true, isAnonymous: true },
      });
      if (!post) throw new TRPCError({ code: "NOT_FOUND", message: "Post not found" });
      if (post.isLocked) throw new TRPCError({ code: "FORBIDDEN", message: "This post is locked." });

      // If this is a reply, validate parent exists on the same post
      if (input.parentId) {
        const parent = await ctx.db.query.comments.findFirst({
          where: and(eq(comments.id, input.parentId), isNull(comments.deletedAt)),
          columns: { postId: true, authorId: true },
        });
        if (!parent || parent.postId !== input.postId) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid parent comment." });
        }
      }

      const [comment] = await ctx.db
        .insert(comments)
        .values({ authorId: userId, ...input })
        .returning();

      if (!comment) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // Notification: reply to a comment
      if (input.parentId) {
        const parent = await ctx.db.query.comments.findFirst({
          where: eq(comments.id, input.parentId),
          columns: { authorId: true, isAnonymous: true },
        });
        if (parent && parent.authorId !== userId) {
          await ctx.db.insert(notifications).values({
            userId: parent.authorId,
            type: "comment_reply",
            referenceId: comment.id,
            referenceType: "comment",
            message: "Someone replied to your comment.",
          });
        }
      } else if (post.authorId !== userId) {
        // Notification: new top-level comment on post
        await ctx.db.insert(notifications).values({
          userId: post.authorId,
          type: "comment_reply",
          referenceId: comment.id,
          referenceType: "comment",
          message: "Someone commented on your post.",
        });
      }

      return comment;
    }),

  /** Edit a comment's content. Only the author can edit, within soft-delete rules. */
  update: protectedProcedure
    .input(updateCommentSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;

      const existing = await ctx.db.query.comments.findFirst({
        where: and(eq(comments.id, input.commentId), isNull(comments.deletedAt)),
        columns: { authorId: true },
      });
      if (!existing) throw new TRPCError({ code: "NOT_FOUND" });
      if (existing.authorId !== userId) throw new TRPCError({ code: "FORBIDDEN" });

      const [updated] = await ctx.db
        .update(comments)
        .set({ content: input.content, updatedAt: new Date() })
        .where(eq(comments.id, input.commentId))
        .returning();

      return updated;
    }),

  /**
   * Soft-delete a comment.
   * Content is replaced with placeholder in list queries.
   * Moderators can delete any comment.
   */
  delete: protectedProcedure
    .input(deleteCommentSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;

      const comment = await ctx.db.query.comments.findFirst({
        where: and(eq(comments.id, input.commentId), isNull(comments.deletedAt)),
        columns: { authorId: true },
      });
      if (!comment) throw new TRPCError({ code: "NOT_FOUND" });

      const profile = await ctx.db.query.userProfiles.findFirst({
        where: eq(userProfiles.userId, userId),
        columns: { role: true },
      });
      const isMod = profile?.role === "moderator" || profile?.role === "admin";

      if (comment.authorId !== userId && !isMod) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      await ctx.db
        .update(comments)
        .set({ deletedAt: new Date() })
        .where(eq(comments.id, input.commentId));

      return { success: true };
    }),

  /**
   * Vote on a comment (+1 helpful / -1 not helpful).
   * Re-voting with the same value removes the vote (toggle).
   */
  vote: protectedProcedure
    .input(voteCommentSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;

      const existing = await ctx.db.query.commentVotes.findFirst({
        where: and(
          eq(commentVotes.userId, userId),
          eq(commentVotes.commentId, input.commentId),
        ),
      });

      if (existing) {
        if (existing.value === input.value) {
          // Toggle off
          await ctx.db
            .delete(commentVotes)
            .where(
              and(
                eq(commentVotes.userId, userId),
                eq(commentVotes.commentId, input.commentId),
              ),
            );
          return { voted: false, value: 0 };
        }
        // Change vote direction
        await ctx.db
          .update(commentVotes)
          .set({ value: input.value })
          .where(
            and(
              eq(commentVotes.userId, userId),
              eq(commentVotes.commentId, input.commentId),
            ),
          );
        return { voted: true, value: input.value };
      }

      await ctx.db.insert(commentVotes).values({
        userId,
        commentId: input.commentId,
        value: input.value,
      });

      // Notify comment author if upvoted
      if (input.value === 1) {
        const comment = await ctx.db.query.comments.findFirst({
          where: eq(comments.id, input.commentId),
          columns: { authorId: true },
        });
        if (comment && comment.authorId !== userId) {
          await ctx.db.insert(notifications).values({
            userId: comment.authorId,
            type: "comment_vote",
            referenceId: input.commentId,
            referenceType: "comment",
            message: "Someone found your comment helpful.",
          });
        }
      }

      return { voted: true, value: input.value };
    }),
});