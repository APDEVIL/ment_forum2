import { z } from "zod";

import {
  ANXIETY_TRIGGERS,
  LIMITS,
  MAX_PAGE_SIZE,
  POST_CATEGORIES,
  REACTION_TYPES,
  REPORT_REASONS,
  RESOURCE_CATEGORIES,
  USER_ROLES,
} from "./constants";

// ─────────────────────────────────────────────────────────────────────────────
// IMPORTANT: Do NOT use .default() on fields that are used with react-hook-form.
//
// Zod's .default(x) makes the field optional in the SCHEMA INPUT type
// (triggers?: T | undefined) but required in the OUTPUT type (triggers: T).
// react-hook-form uses the INPUT type for TFieldValues, creating a mismatch
// with the OUTPUT type used by zodResolver — causing type errors like:
//   "Type 'undefined' is not assignable to type 'AnxietyTrigger[]'"
//
// Rule: schemas used with useForm() must have all required fields explicitly
// required. The form's defaultValues prop provides runtime defaults instead.
// Schemas used only server-side (tRPC input parsing) may use .default() freely.
// ─────────────────────────────────────────────────────────────────────────────

// ── Reusable primitives ───────────────────────────────────────────────────────

const uuidSchema = z.string().uuid();

export const paginationSchema = z.object({
  limit:  z.number().int().min(1).max(MAX_PAGE_SIZE).default(20),
  cursor: uuidSchema.optional(),
});

// ── User / profile ────────────────────────────────────────────────────────────

export const updateProfileSchema = z.object({
  displayName:      z.string().min(2, "Display name must be at least 2 characters").max(LIMITS.DISPLAY_NAME_MAX).optional(),
  bio:              z.string().max(LIMITS.BIO_MAX).optional(),
  defaultAnonymous: z.boolean().optional(),
  journeyPublic:    z.boolean().optional(),
  avatarUrl:        z.string().url().optional(),
});

export const updateNotificationPrefsSchema = z.object({
  commentReplies:    z.boolean().optional(),
  postReactions:     z.boolean().optional(),
  mentions:          z.boolean().optional(),
  moderationAlerts:  z.boolean().optional(),
  emailDigest:       z.boolean().optional(),
});

// ── Mood & anxiety check-ins ──────────────────────────────────────────────────

export const createMoodLogSchema = z.object({
  mood: z.number().int().min(1, "Mood must be between 1 and 10").max(10, "Mood must be between 1 and 10"),
  note: z.string().max(500).optional(),
});

/**
 * Anxiety check-in schema.
 * `triggers` is required (non-optional array) so react-hook-form's TFieldValues
 * matches. The form provides `defaultValues: { triggers: [] }` at runtime.
 */
export const createAnxietyCheckinSchema = z.object({
  level: z
    .number()
    .int()
    .min(1, "Level must be between 1 and 5")
    .max(5, "Level must be between 1 and 5"),
  triggers:        z.array(z.enum(ANXIETY_TRIGGERS)).max(5, "Select up to 5 triggers"),
  physicalSymptoms:z.string().max(300).optional(),
  copingUsed:      z.string().max(300).optional(),
});

export const moodHistorySchema = z.object({
  days: z.number().int().min(7).max(90).default(30),
});

// ── Posts ─────────────────────────────────────────────────────────────────────

/**
 * Post creation schema.
 * `isAnonymous` and `tagIds` are required (not optional, not defaulted) so
 * react-hook-form types work correctly. Forms set defaultValues explicitly.
 */
export const createPostSchema = z.object({
  title: z
    .string()
    .min(5, "Title must be at least 5 characters")
    .max(LIMITS.POST_TITLE_MAX),
  content: z
    .string()
    .min(20, "Please share a bit more (at least 20 characters)")
    .max(LIMITS.POST_CONTENT_MAX),
  category:    z.enum(POST_CATEGORIES),
  isAnonymous: z.boolean(),
  tagIds:      z.array(uuidSchema).max(LIMITS.TAGS_PER_POST, `Maximum ${LIMITS.TAGS_PER_POST} tags per post`),
});

export const updatePostSchema = z.object({
  postId:      uuidSchema,
  title:       z.string().min(5).max(LIMITS.POST_TITLE_MAX).optional(),
  content:     z.string().min(20).max(LIMITS.POST_CONTENT_MAX).optional(),
  category:    z.enum(POST_CATEGORIES).optional(),
  isAnonymous: z.boolean().optional(),
  tagIds:      z.array(uuidSchema).max(LIMITS.TAGS_PER_POST).optional(),
});

export const listPostsSchema = paginationSchema.extend({
  category: z.enum(POST_CATEGORIES).optional(),
  tagId:    uuidSchema.optional(),
  sortBy:   z.enum(["latest", "top"]).default("latest"),
  search:   z.string().min(2).max(100).optional(),
});

export const getPostSchema = z.object({ postId: uuidSchema });

export const deletePostSchema = z.object({ postId: uuidSchema });

// ── Comments ──────────────────────────────────────────────────────────────────

/**
 * Comment creation schema.
 * `isAnonymous` is required (not defaulted) — form provides defaultValues.
 */
export const createCommentSchema = z.object({
  postId:      uuidSchema,
  content:     z.string().min(2, "Comment is too short").max(LIMITS.COMMENT_CONTENT_MAX),
  parentId:    uuidSchema.optional(),
  isAnonymous: z.boolean(),
});

export const updateCommentSchema = z.object({
  commentId: uuidSchema,
  content:   z.string().min(2).max(LIMITS.COMMENT_CONTENT_MAX),
});

export const deleteCommentSchema = z.object({ commentId: uuidSchema });

export const listCommentsSchema = z.object({
  postId: uuidSchema,
  limit:  z.number().int().min(1).max(100).default(50),
  offset: z.number().int().min(0).default(0),
});

export const voteCommentSchema = z.object({
  commentId: uuidSchema,
  value:     z.union([z.literal(1), z.literal(-1)]),
});

// ── Reactions & bookmarks ─────────────────────────────────────────────────────

export const toggleReactionSchema  = z.object({ postId: uuidSchema, type: z.enum(REACTION_TYPES) });
export const toggleBookmarkSchema  = z.object({ postId: uuidSchema });
export const listBookmarksSchema   = paginationSchema;

// ── Resources ─────────────────────────────────────────────────────────────────

export const listResourcesSchema = z.object({
  category: z.enum(RESOURCE_CATEGORIES).optional(),
  region:   z.string().max(10).optional(),
});

export const createResourceSchema = z.object({
  title:       z.string().min(3).max(150),
  description: z.string().max(500).optional(),
  url:         z.string().url("Must be a valid URL"),
  category:    z.enum(RESOURCE_CATEGORIES),
  region:      z.string().max(10).default("global"),
  phoneNumber: z.string().max(30).optional(),
});

export const verifyResourceSchema = z.object({
  resourceId: uuidSchema,
  isVerified: z.boolean(),
});

// ── Reports ───────────────────────────────────────────────────────────────────

export const createReportSchema = z.object({
  targetType: z.enum(["post", "comment"]),
  targetId:   uuidSchema,
  reason:     z.enum(REPORT_REASONS),
  details:    z.string().max(LIMITS.REPORT_DETAILS_MAX).optional(),
});

export const listReportsSchema = paginationSchema.extend({
  status: z.enum(["pending", "reviewed", "actioned", "dismissed"]).optional(),
});

export const updateReportStatusSchema = z.object({
  reportId: uuidSchema,
  status:   z.enum(["reviewed", "actioned", "dismissed"]),
});

// ── Moderation ────────────────────────────────────────────────────────────────

export const moderationActionSchema = z.object({
  targetUserId:  z.string(),
  action:        z.enum(["warn", "remove_post", "remove_comment", "ban_temporary", "ban_permanent", "unban"]),
  reason:        z.string().min(5, "Please provide a reason").max(500),
  reportId:      uuidSchema.optional(),
  durationHours: z.number().int().min(1).max(8760).optional(),
});

export const reviewCrisisFlagSchema = z.object({
  flagId:   uuidSchema,
  severity: z.enum(["low", "medium", "high", "critical"]).optional(),
});

export const updateUserRoleSchema = z.object({
  targetUserId: z.string(),
  role:         z.enum(USER_ROLES),
});

// ── Notifications ─────────────────────────────────────────────────────────────

export const markNotificationReadSchema = z.object({ notificationId: uuidSchema });

export const listNotificationsSchema = paginationSchema.extend({
  unreadOnly: z.boolean().default(false),
});

// ── Tags ──────────────────────────────────────────────────────────────────────

export const createTagSchema = z.object({
  name:  z.string().min(2).max(LIMITS.TAG_NAME_MAX).regex(/^[a-z0-9-]+$/, "Tag name: lowercase letters, numbers, hyphens only"),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Must be a valid hex color"),
});

// ── Inferred types ────────────────────────────────────────────────────────────

export type CreatePostInput          = z.infer<typeof createPostSchema>;
export type UpdatePostInput          = z.infer<typeof updatePostSchema>;
export type ListPostsInput           = z.infer<typeof listPostsSchema>;
export type CreateCommentInput       = z.infer<typeof createCommentSchema>;
export type CreateMoodLogInput       = z.infer<typeof createMoodLogSchema>;
export type CreateAnxietyCheckinInput= z.infer<typeof createAnxietyCheckinSchema>;
export type UpdateProfileInput       = z.infer<typeof updateProfileSchema>;
export type ModerationActionInput    = z.infer<typeof moderationActionSchema>;
export type CreateTagInput           = z.infer<typeof createTagSchema>;