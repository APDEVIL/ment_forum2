import { TRPCError } from "@trpc/server";
import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";

import { createTRPCRouter, protectedProcedure, publicProcedure } from "@/server/api/trpc";
import { resources, userProfiles } from "@/server/db/schema";
import {
  createResourceSchema,
  listResourcesSchema,
  verifyResourceSchema,
} from "@/lib/validators";

// ── Shared input schemas (inline — never use dynamic import() for tRPC inputs) ─

const resourceIdSchema = z.object({ resourceId: z.string().uuid() });

/** Helper: assert caller is at least a moderator. */
async function requireMod(ctx: {
  db: any;
  session: { user: { id: string } };
}) {
  const profile = await ctx.db.query.userProfiles.findFirst({
    where: eq(userProfiles.userId, ctx.session.user.id),
    columns: { role: true },
  });
  if (!profile || (profile.role !== "moderator" && profile.role !== "admin")) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Moderator access required." });
  }
  return profile;
}

export const resourceRouter = createTRPCRouter({
  /**
   * List verified resources filtered by category and/or region.
   * Public — visible to all visitors.
   * Crisis resources are always surfaced first regardless of filter.
   */
  list: publicProcedure
    .input(listResourcesSchema)
    .query(async ({ ctx, input }) => {
      const conditions = [eq(resources.isVerified, true)];
      if (input.category) conditions.push(eq(resources.category, input.category));
      if (input.region)   conditions.push(eq(resources.region, input.region));

      const rows = await ctx.db.query.resources.findMany({
        where: and(...conditions),
        orderBy: [asc(resources.category), asc(resources.title)],
      });

      // Always inject global crisis resources on top when filtering by region
      if (input.region) {
        const globalCrisis = await ctx.db.query.resources.findMany({
          where: and(
            eq(resources.isVerified, true),
            eq(resources.category, "crisis"),
            eq(resources.region, "global"),
          ),
        });
        const existingIds = new Set(rows.map((r: { id: string }) => r.id));
        const extras = globalCrisis.filter((r: { id: string }) => !existingIds.has(r.id));
        return [...extras, ...rows];
      }

      return rows;
    }),

  /**
   * List ALL resources including unverified — mod panel only.
   */
  listAll: protectedProcedure
    .input(listResourcesSchema)
    .query(async ({ ctx, input }) => {
      await requireMod(ctx);

      const conditions = [];
      if (input.category) conditions.push(eq(resources.category, input.category));
      if (input.region)   conditions.push(eq(resources.region, input.region));

      return ctx.db.query.resources.findMany({
        where: conditions.length ? and(...conditions) : undefined,
        orderBy: [asc(resources.isVerified), asc(resources.category), asc(resources.title)],
      });
    }),

  /**
   * Any logged-in user can suggest a resource.
   * Starts unverified until a mod approves.
   */
  suggest: protectedProcedure
    .input(createResourceSchema)
    .mutation(async ({ ctx, input }) => {
      const [resource] = await ctx.db
        .insert(resources)
        .values({ ...input, addedById: ctx.session.user.id, isVerified: false })
        .returning();
      return resource;
    }),

  /** Verify or unverify a resource. Moderator+ only. */
  verify: protectedProcedure
    .input(verifyResourceSchema)
    .mutation(async ({ ctx, input }) => {
      await requireMod(ctx);

      const [updated] = await ctx.db
        .update(resources)
        .set({ isVerified: input.isVerified, updatedAt: new Date() })
        .where(eq(resources.id, input.resourceId))
        .returning();

      if (!updated) throw new TRPCError({ code: "NOT_FOUND" });
      return updated;
    }),

  /**
   * Permanently delete a resource. Moderator+ only.
   * Input uses inline z.object — never dynamic import() for tRPC schemas.
   */
  delete: protectedProcedure
    .input(resourceIdSchema)
    .mutation(async ({ ctx, input }) => {
      await requireMod(ctx);
      await ctx.db.delete(resources).where(eq(resources.id, input.resourceId));
      return { success: true };
    }),
});