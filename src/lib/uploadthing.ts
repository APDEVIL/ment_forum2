import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";

import { auth } from "@/server/better-auth";
import { db } from "@/server/db";
import { userProfiles } from "@/server/db/schema";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";

const f = createUploadthing();

/**
 * Shared auth helper — runs inside every route's middleware.
 * Throws an UploadThingError (→ 401) if the user isn't logged in.
 */
async function requireAuth() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) throw new UploadThingError("Unauthorized");
  return session.user;
}

export const ourFileRouter = {
  /**
   * Avatar upload
   * - Max 4 MB, images only
   * - After upload completes, the avatarUrl is saved to userProfiles
   */
  avatarUploader: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
    .middleware(async () => {
      const user = await requireAuth();
      return { userId: user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      await db
        .update(userProfiles)
        .set({ avatarUrl: file.ufsUrl, updatedAt: new Date() })
        .where(eq(userProfiles.userId, metadata.userId));

      return { uploadedBy: metadata.userId, url: file.ufsUrl };
    }),

  /**
   * Post image upload
   * - Max 8 MB, up to 4 images per post
   * - Returns the URL; the router stores it alongside post content
   */
  postImageUploader: f({ image: { maxFileSize: "8MB", maxFileCount: 4 } })
    .middleware(async () => {
      const user = await requireAuth();
      return { userId: user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return { uploadedBy: metadata.userId, url: file.ufsUrl };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;