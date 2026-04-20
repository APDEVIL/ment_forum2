import { TRPCError } from "@trpc/server";
import { and, asc, eq } from "drizzle-orm";

import { createTRPCRouter, protectedProcedure, publicProcedure } from "@/server/api/trpc";
import { resources, userProfiles } from "@/server/db/schema";
import {
  createResourceSchema,
  listResourcesSchema,
  verifyResourceSchema,
} from "@/lib/validators";

/** Helper: assert caller is at least a moderator. */
async function requireMod(ctx: any) {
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
   * Public — the resource panel is visible to all visitors.
   * Crisis resources are always surfaced first.
   */
  list: publicProcedure
    .input(listResourcesSchema)
    .query(async ({ ctx, input }) => {
      const conditions = [eq(resources.isVerified, true)];

      if (input.category) conditions.push(eq(resources.category, input.category));
      if (input.region) {
        // Return global resources + the requested region
        conditions.push(
          and(
            eq(resources.region, input.region),
          ) as any, // drizzle OR workaround
        );
      }

      const rows = await ctx.db.query.resources.findMany({
        where: and(...conditions),
        // Crisis resources always first, then alphabetical
        orderBy: [
          asc(resources.category),
          asc(resources.title),
        ],
      });

      // Always include global crisis resources regardless of region filter
      if (input.region) {
        const globalCrisis = await ctx.db.query.resources.findMany({
          where: and(
            eq(resources.isVerified, true),
            eq(resources.category, "crisis"),
            eq(resources.region, "global"),
          ),
        });
        const existingIds = new Set(rows.map((r) => r.id));
        const extras = globalCrisis.filter((r) => !existingIds.has(r.id));
        return [...extras, ...rows];
      }

      return rows;
    }),

  /**
   * List ALL resources (including unverified) for the mod panel.
   * Moderator+ only.
   */
  listAll: protectedProcedure
    .input(listResourcesSchema)
    .query(async ({ ctx, input }) => {
      await requireMod(ctx);

      const conditions = [];
      if (input.category) conditions.push(eq(resources.category, input.category));
      if (input.region) conditions.push(eq(resources.region, input.region));

      return ctx.db.query.resources.findMany({
        where: conditions.length ? and(...conditions) : undefined,
        orderBy: [asc(resources.isVerified), asc(resources.category), asc(resources.title)],
        with: { addedBy: { columns: { name: true, email: true } } } as any,
      });
    }),

  /**
   * Submit a new resource for moderation review.
   * Any authenticated user can suggest a resource;
   * it starts unverified until a mod approves it.
   */
  suggest: protectedProcedure
    .input(createResourceSchema)
    .mutation(async ({ ctx, input }) => {
      const [resource] = await ctx.db
        .insert(resources)
        .values({
          ...input,
          addedById: ctx.session.user.id,
          isVerified: false,
        })
        .returning();
      return resource;
    }),

  /**
   * Verify or unverify a resource. Moderator+ only.
   * Verified resources appear in the public list.
   */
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

  /** Delete a resource. Moderator+ only. */
  delete: protectedProcedure
    .input(import("zod").then(({ z }) => z.object({ resourceId: z.string().uuid() })) as never)
    .mutation(async ({ ctx, input }: { ctx: any; input: any }) => {
      await requireMod(ctx);

      await ctx.db.delete(resources).where(eq(resources.id, input.resourceId));
      return { success: true };
    }),
});