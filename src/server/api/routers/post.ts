import { TRPCError } from "@trpc/server";
import { and, asc, desc, eq, ilike, isNull, lt, sql } from "drizzle-orm";

import { createTRPCRouter, protectedProcedure, publicProcedure } from "@/server/api/trpc";
import {
  bookmarks,
  comments,
  crisisFlags,
  notifications,
  postTags,
  posts,
  reactions,
  tags,
  userProfiles,
} from "@/server/db/schema";
import {
  createPostSchema,
  createTagSchema,
  deletePostSchema,
  getPostSchema,
  listPostsSchema,
  updatePostSchema,
} from "@/lib/validators";
import { detectCrisis } from "@/lib/constants";

export const postRouter = createTRPCRouter({
  // ── Public ─────────────────────────────────────────────────────────────────

  /**
   * Paginated post feed with optional category, tag, and search filters.
   * Cursor-based pagination using createdAt + id for stable ordering.
   * Anonymous posts have authorId stripped before returning.
   */
  list: publicProcedure
    .input(listPostsSchema)
    .query(async ({ ctx, input }) => {
      const { limit, cursor, category, tagId, sortBy, search } = input;

      const conditions = [isNull(posts.deletedAt)];

      if (category) conditions.push(eq(posts.category, category));
      if (search) conditions.push(ilike(posts.content, `%${search}%`));

      // If filtering by tag, use a subquery on post_tags
      let tagFilteredIds: string[] | undefined;
      if (tagId) {
        const tagRows = await ctx.db
          .select({ postId: postTags.postId })
          .from(postTags)
          .where(eq(postTags.tagId, tagId));
        tagFilteredIds = tagRows.map((r) => r.postId);
        if (tagFilteredIds.length === 0) return { items: [], nextCursor: null };
        conditions.push(sql`${posts.id} = ANY(${tagFilteredIds})`);
      }

      // Cursor: posts older than the cursor post
      if (cursor) {
        const cursorPost = await ctx.db.query.posts.findFirst({
          where: eq(posts.id, cursor),
          columns: { createdAt: true },
        });
        if (cursorPost) {
          conditions.push(lt(posts.createdAt, cursorPost.createdAt));
        }
      }

      const orderBy =
        sortBy === "top"
          ? desc(sql`reaction_count`)
          : desc(posts.createdAt);

      const rows = await ctx.db
        .select({
          id: posts.id,
          title: posts.title,
          content: sql<string>`LEFT(${posts.content}, 300)`.as("content"), // preview only
          category: posts.category,
          isAnonymous: posts.isAnonymous,
          authorId: posts.authorId,
          isPinned: posts.isPinned,
          isLocked: posts.isLocked,
          createdAt: posts.createdAt,
          reactionCount: sql<number>`COUNT(DISTINCT ${reactions.id})`.as("reaction_count"),
          commentCount: sql<number>`COUNT(DISTINCT ${comments.id})`.as("comment_count"),
        })
        .from(posts)
        .leftJoin(reactions, eq(reactions.postId, posts.id))
        .leftJoin(comments, and(eq(comments.postId, posts.id), isNull(comments.deletedAt)))
        .where(and(...conditions))
        .groupBy(posts.id)
        .orderBy(orderBy)
        .limit(limit + 1); // fetch one extra to detect next page

      const hasNextPage = rows.length > limit;
      const items = hasNextPage ? rows.slice(0, limit) : rows;

      // Fetch tags for these posts in a single query
      const postIds = items.map((r) => r.id);
      const tagRows = postIds.length
        ? await ctx.db
            .select({ postId: postTags.postId, tag: tags })
            .from(postTags)
            .innerJoin(tags, eq(tags.id, postTags.tagId))
            .where(sql`${postTags.postId} = ANY(${postIds})`)
        : [];

      const tagsByPost = tagRows.reduce<Record<string, typeof tagRows>>((acc, row) => {
        (acc[row.postId] ??= []).push(row);
        return acc;
      }, {});

      return {
        items: items.map((post) => ({
          ...post,
          // Strip author identity for anonymous posts
          authorId: post.isAnonymous ? null : post.authorId,
          tags: (tagsByPost[post.id] ?? []).map((r) => r.tag),
        })),
        nextCursor: hasNextPage ? items[items.length - 1]!.id : null,
      };
    }),

  /**
   * Full single post with author profile, tags, and reaction breakdown.
   * Used on the post detail page.
   */
  get: publicProcedure
    .input(getPostSchema)
    .query(async ({ ctx, input }) => {
      const post = await ctx.db.query.posts.findFirst({
        where: and(eq(posts.id, input.postId), isNull(posts.deletedAt)),
        with: {
          author: {
            with: {
              profile: {
                columns: { displayName: true, avatarUrl: true, role: true },
              },
            },
            columns: { name: true },
          },
          postTags: { with: { tag: true } },
          // Include crisis flags so PostDetail can show the CrisisBanner
          crisisFlags: {
            columns: {
              id:              true,
              severity:        true,
              autoFlagged:     true,
              matchedKeywords: true,
              reviewedAt:      true,
            },
          },
        },
      });

      if (!post) throw new TRPCError({ code: "NOT_FOUND", message: "Post not found" });

      // Aggregate reactions by type
      const reactionCounts = await ctx.db
        .select({
          type:  reactions.type,
          count: sql<number>`COUNT(*)`.as("count"),
        })
        .from(reactions)
        .where(eq(reactions.postId, input.postId))
        .groupBy(reactions.type);

      // If the requester is logged in, check their personal reactions + bookmark
      let myReactions: string[] = [];
      let isBookmarked = false;
      if (ctx.session?.user) {
        const myRxns = await ctx.db.query.reactions.findMany({
          where: and(
            eq(reactions.postId, input.postId),
            eq(reactions.userId, ctx.session.user.id),
          ),
          columns: { type: true },
        });
        myReactions = myRxns.map((r) => r.type);

        const bm = await ctx.db.query.bookmarks.findFirst({
          where: and(
            eq(bookmarks.postId, input.postId),
            eq(bookmarks.userId, ctx.session.user.id),
          ),
        });
        isBookmarked = !!bm;
      }

      return {
        ...post,
        authorId: post.isAnonymous ? null : post.authorId,
        author: post.isAnonymous
          ? null
          : {
              name:      post.author?.profile?.displayName ?? post.author?.name ?? null,
              avatarUrl: post.author?.profile?.avatarUrl ?? null,
              role:      post.author?.profile?.role ?? "user",
            },
        tags:          post.postTags.map((pt) => pt.tag),
        // crisisFlags is now typed from the with clause — no cast needed in component
        crisisFlags:   post.crisisFlags,
        reactionCounts,
        myReactions,
        isBookmarked,
      };
    }),

  // ── Protected ──────────────────────────────────────────────────────────────

  /**
   * Create a new post.
   * Runs crisis keyword detection before insert and creates a crisisFlag
   * row automatically if matched. Notifies moderators via notification row.
   */
  create: protectedProcedure
    .input(createPostSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;

      // Check if user is banned
      const profile = await ctx.db.query.userProfiles.findFirst({
        where: eq(userProfiles.userId, userId),
        columns: { isBanned: true, banExpiresAt: true },
      });
      if (profile?.isBanned) {
        const expired = profile.banExpiresAt && profile.banExpiresAt < new Date();
        if (!expired) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Your account is currently suspended." });
        }
        // Ban has expired — lift it silently
        await ctx.db
          .update(userProfiles)
          .set({ isBanned: false, banExpiresAt: null })
          .where(eq(userProfiles.userId, userId));
      }

      const { tagIds, ...postData } = input;

      const [post] = await ctx.db
        .insert(posts)
        .values({ authorId: userId, ...postData })
        .returning();

      if (!post) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // Insert tag associations
      if (tagIds.length > 0) {
        await ctx.db.insert(postTags).values(
          tagIds.map((tagId) => ({ postId: post.id, tagId })),
        );
      }

      // Crisis keyword detection
      const crisis = detectCrisis(input.content + " " + input.title);
      if (crisis) {
        await ctx.db.insert(crisisFlags).values({
          postId: post.id,
          autoFlagged: true,
          severity: crisis.severity,
          matchedKeywords: crisis.matchedKeywords,
        });

        // Notify all moderators/admins
        const mods = await ctx.db.query.userProfiles.findMany({
          where: sql`${userProfiles.role} IN ('moderator', 'admin')`,
          columns: { userId: true },
        });

        if (mods.length > 0) {
          await ctx.db.insert(notifications).values(
            mods.map((mod) => ({
              userId: mod.userId,
              type: "moderator_action" as const,
              referenceId: post.id,
              referenceType: "post",
              message: `Crisis flag (${crisis.severity}): a new post needs review.`,
            })),
          );
        }
      }

      return post;
    }),

  /** Edit post title, content, category, tags, or anonymous flag. */
  update: protectedProcedure
    .input(updatePostSchema)
    .mutation(async ({ ctx, input }) => {
      const { postId, tagIds, ...fields } = input;
      const userId = ctx.session.user.id;

      const existing = await ctx.db.query.posts.findFirst({
        where: and(eq(posts.id, postId), isNull(posts.deletedAt)),
        columns: { authorId: true },
      });
      if (!existing) throw new TRPCError({ code: "NOT_FOUND" });
      if (existing.authorId !== userId) throw new TRPCError({ code: "FORBIDDEN" });

      const [updated] = await ctx.db
        .update(posts)
        .set({ ...fields, updatedAt: new Date() })
        .where(eq(posts.id, postId))
        .returning();

      // Replace tags if provided
      if (tagIds !== undefined) {
        await ctx.db.delete(postTags).where(eq(postTags.postId, postId));
        if (tagIds.length > 0) {
          await ctx.db.insert(postTags).values(
            tagIds.map((tagId) => ({ postId, tagId })),
          );
        }
      }

      return updated;
    }),

  /**
   * Soft-delete a post.
   * The author can delete their own. Mods/admins can delete any.
   */
  delete: protectedProcedure
    .input(deletePostSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;

      const post = await ctx.db.query.posts.findFirst({
        where: and(eq(posts.id, input.postId), isNull(posts.deletedAt)),
        columns: { authorId: true },
      });
      if (!post) throw new TRPCError({ code: "NOT_FOUND" });

      const profile = await ctx.db.query.userProfiles.findFirst({
        where: eq(userProfiles.userId, userId),
        columns: { role: true },
      });

      const isMod = profile?.role === "moderator" || profile?.role === "admin";
      if (post.authorId !== userId && !isMod) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      await ctx.db
        .update(posts)
        .set({ deletedAt: new Date() })
        .where(eq(posts.id, input.postId));

      return { success: true };
    }),

  // ── Tags ───────────────────────────────────────────────────────────────────

  /** List all available tags. Used to populate tag selectors in the post form. */
  listTags: publicProcedure.query(async ({ ctx }) => {
    return ctx.db.query.tags.findMany({ orderBy: asc(tags.name) });
  }),

  /** Create a new tag. Moderator+ only. */
  createTag: protectedProcedure
    .input(createTagSchema)
    .mutation(async ({ ctx, input }) => {
      const profile = await ctx.db.query.userProfiles.findFirst({
        where: eq(userProfiles.userId, ctx.session.user.id),
        columns: { role: true },
      });
      if (!profile || (profile.role !== "moderator" && profile.role !== "admin")) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      const [tag] = await ctx.db.insert(tags).values(input).returning();
      return tag;
    }),

  // ── My posts ───────────────────────────────────────────────────────────────

  /** Get the current user's own posts, including soft-deleted ones. */
  getMyPosts: protectedProcedure.query(async ({ ctx }) => {
    return ctx.db.query.posts.findMany({
      where: eq(posts.authorId, ctx.session.user.id),
      orderBy: desc(posts.createdAt),
      with: { postTags: { with: { tag: true } } },
    });
  }),
});