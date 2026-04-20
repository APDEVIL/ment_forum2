import { relations, sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  smallint,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

// ─────────────────────────────────────────────────────────────────────────────
// Enums
// ─────────────────────────────────────────────────────────────────────────────

export const userRoleEnum = pgEnum("user_role", [
  "user",
  "moderator",
  "admin",
]);

export const postCategoryEnum = pgEnum("post_category", [
  "anxiety",
  "depression",
  "grief",
  "trauma",
  "recovery",
  "relationships",
  "self_care",
  "medication",
  "therapy",
  "general",
]);

export const reactionTypeEnum = pgEnum("reaction_type", [
  "support",
  "hug",
  "relate",
  "strength",
  "hopeful",
]);

export const reportReasonEnum = pgEnum("report_reason", [
  "spam",
  "harmful_content",
  "harassment",
  "crisis_concern",
  "misinformation",
  "other",
]);

export const reportStatusEnum = pgEnum("report_status", [
  "pending",
  "reviewed",
  "actioned",
  "dismissed",
]);

export const moderationActionEnum = pgEnum("moderation_action_type", [
  "warn",
  "remove_post",
  "remove_comment",
  "ban_temporary",
  "ban_permanent",
  "unban",
]);

export const notificationTypeEnum = pgEnum("notification_type", [
  "comment_reply",
  "post_reaction",
  "comment_vote",
  "mention",
  "moderator_action",
  "system",
]);

export const crisisflagSeverityEnum = pgEnum("crisis_severity", [
  "low",
  "medium",
  "high",
  "critical",
]);

export const resourceCategoryEnum = pgEnum("resource_category", [
  "crisis",
  "anxiety",
  "depression",
  "grief",
  "therapy",
  "self_care",
  "medication",
  "community",
  "hotline",
]);

// ─────────────────────────────────────────────────────────────────────────────
// better-auth managed tables
// These are created by better-auth. We define them here so Drizzle relations
// work correctly, but better-auth owns the migrations for these.
// ─────────────────────────────────────────────────────────────────────────────

export const users = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
});

export const sessions = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
});

export const accounts = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
});

export const verifications = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at"),
  updatedAt: timestamp("updated_at"),
});

// ─────────────────────────────────────────────────────────────────────────────
// User profiles & mental-health-specific tables
// ─────────────────────────────────────────────────────────────────────────────

export const userProfiles = pgTable("user_profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  displayName: varchar("display_name", { length: 50 }),
  bio: text("bio"),
  avatarUrl: text("avatar_url"),
  // Whether this user prefers to post anonymously by default
  defaultAnonymous: boolean("default_anonymous").notNull().default(false),
  role: userRoleEnum("role").notNull().default("user"),
  // Soft ban: user can log in but cannot post/comment
  isBanned: boolean("is_banned").notNull().default(false),
  banExpiresAt: timestamp("ban_expires_at"),
  // Forum-specific: journey visibility (public / friends / private)
  journeyPublic: boolean("journey_public").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

// Daily mood check-in (1–10 scale)
export const moodLogs = pgTable(
  "mood_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    // 1 = very low, 10 = excellent
    mood: smallint("mood").notNull(),
    note: text("note"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("mood_logs_user_idx").on(t.userId)],
);

// Structured anxiety check-in (separate from general mood)
export const anxietyCheckins = pgTable(
  "anxiety_checkins",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    // 1 = minimal, 5 = severe
    level: smallint("level").notNull(),
    // Array of trigger keywords: "sleep", "work", "social", "health", "finances"
    triggers: text("triggers")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    physicalSymptoms: text("physical_symptoms"),
    copingUsed: text("coping_used"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("anxiety_checkins_user_idx").on(t.userId)],
);

// ─────────────────────────────────────────────────────────────────────────────
// Posts
// ─────────────────────────────────────────────────────────────────────────────

export const posts = pgTable(
  "posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    authorId: text("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 200 }).notNull(),
    content: text("content").notNull(),
    category: postCategoryEnum("category").notNull(),
    // When true, authorId is hidden from public API responses
    isAnonymous: boolean("is_anonymous").notNull().default(false),
    // Pinned by moderators
    isPinned: boolean("is_pinned").notNull().default(false),
    // Locked: no new comments allowed
    isLocked: boolean("is_locked").notNull().default(false),
    // Soft delete
    deletedAt: timestamp("deleted_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("posts_author_idx").on(t.authorId),
    index("posts_category_idx").on(t.category),
    index("posts_created_idx").on(t.createdAt),
  ],
);

export const tags = pgTable("tags", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 40 }).notNull().unique(),
  // Colour hex for UI badge (e.g. "#7F77DD")
  color: varchar("color", { length: 7 }).notNull().default("#888780"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const postTags = pgTable(
  "post_tags",
  {
    postId: uuid("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    tagId: uuid("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (t) => [index("post_tags_post_idx").on(t.postId)],
);

// ─────────────────────────────────────────────────────────────────────────────
// Comments (threaded via parentId)
// ─────────────────────────────────────────────────────────────────────────────

export const comments = pgTable(
  "comments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    postId: uuid("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    authorId: text("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    // Null = top-level comment; set = reply to another comment
    parentId: uuid("parent_id"),
    content: text("content").notNull(),
    isAnonymous: boolean("is_anonymous").notNull().default(false),
    deletedAt: timestamp("deleted_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("comments_post_idx").on(t.postId),
    index("comments_author_idx").on(t.authorId),
    index("comments_parent_idx").on(t.parentId),
  ],
);

export const commentVotes = pgTable(
  "comment_votes",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    commentId: uuid("comment_id")
      .notNull()
      .references(() => comments.id, { onDelete: "cascade" }),
    // +1 helpful / -1 not helpful
    value: smallint("value").notNull(),
  },
  (t) => [index("comment_votes_comment_idx").on(t.commentId)],
);

// ─────────────────────────────────────────────────────────────────────────────
// Reactions & bookmarks
// ─────────────────────────────────────────────────────────────────────────────

export const reactions = pgTable(
  "reactions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    postId: uuid("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    type: reactionTypeEnum("type").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    index("reactions_post_idx").on(t.postId),
    index("reactions_user_post_idx").on(t.userId, t.postId),
  ],
);

export const bookmarks = pgTable(
  "bookmarks",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    postId: uuid("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("bookmarks_user_idx").on(t.userId)],
);

// ─────────────────────────────────────────────────────────────────────────────
// Mental health resources (curated by admins/mods)
// ─────────────────────────────────────────────────────────────────────────────

export const resources = pgTable("resources", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: varchar("title", { length: 150 }).notNull(),
  description: text("description"),
  url: text("url").notNull(),
  category: resourceCategoryEnum("category").notNull(),
  // Country/region scope, e.g. "IN", "US", "global"
  region: varchar("region", { length: 10 }).notNull().default("global"),
  // Phone number for hotlines
  phoneNumber: varchar("phone_number", { length: 30 }),
  // Verified by a moderator or admin
  isVerified: boolean("is_verified").notNull().default(false),
  addedById: text("added_by_id").references(() => users.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

// ─────────────────────────────────────────────────────────────────────────────
// Crisis detection flags
// ─────────────────────────────────────────────────────────────────────────────

export const crisisFlags = pgTable(
  "crisis_flags",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    postId: uuid("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    // Whether this was flagged by the keyword-detection system vs a human report
    autoFlagged: boolean("auto_flagged").notNull().default(false),
    severity: crisisflagSeverityEnum("severity").notNull().default("low"),
    // Keywords that triggered the auto-flag
    matchedKeywords: text("matched_keywords")
      .array()
      .default(sql`'{}'::text[]`),
    // Has a moderator reviewed this flag
    reviewedAt: timestamp("reviewed_at"),
    reviewedById: text("reviewed_by_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("crisis_flags_post_idx").on(t.postId)],
);

// ─────────────────────────────────────────────────────────────────────────────
// Reports & moderation
// ─────────────────────────────────────────────────────────────────────────────

export const reports = pgTable(
  "reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    reporterId: text("reporter_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    // What is being reported: "post" | "comment"
    targetType: varchar("target_type", { length: 10 }).notNull(),
    targetId: uuid("target_id").notNull(),
    reason: reportReasonEnum("reason").notNull(),
    details: text("details"),
    status: reportStatusEnum("status").notNull().default("pending"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    index("reports_status_idx").on(t.status),
    index("reports_target_idx").on(t.targetType, t.targetId),
  ],
);

export const moderationActions = pgTable(
  "moderation_actions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    moderatorId: text("moderator_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    targetUserId: text("target_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    action: moderationActionEnum("action").notNull(),
    reason: text("reason").notNull(),
    // Reference to the report that triggered this action (optional)
    reportId: uuid("report_id").references(() => reports.id, {
      onDelete: "set null",
    }),
    // For temporary bans: how long the ban lasts
    duration: integer("duration_hours"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("moderation_actions_target_idx").on(t.targetUserId)],
);

// ─────────────────────────────────────────────────────────────────────────────
// Notifications
// ─────────────────────────────────────────────────────────────────────────────

export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: notificationTypeEnum("type").notNull(),
    // The entity this notification is about (postId, commentId, etc.)
    referenceId: uuid("reference_id"),
    referenceType: varchar("reference_type", { length: 20 }),
    // Short human-readable message e.g. "Someone replied to your post"
    message: text("message").notNull(),
    isRead: boolean("is_read").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    index("notifications_user_idx").on(t.userId),
    index("notifications_user_read_idx").on(t.userId, t.isRead),
  ],
);

export const notificationPrefs = pgTable("notification_prefs", {
  userId: text("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  // In-app notification toggles
  commentReplies: boolean("comment_replies").notNull().default(true),
  postReactions: boolean("post_reactions").notNull().default(true),
  mentions: boolean("mentions").notNull().default(true),
  moderationAlerts: boolean("moderation_alerts").notNull().default(true),
  // Email digest (weekly summary)
  emailDigest: boolean("email_digest").notNull().default(false),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

// ─────────────────────────────────────────────────────────────────────────────
// Relations
// ─────────────────────────────────────────────────────────────────────────────

export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(userProfiles, {
    fields: [users.id],
    references: [userProfiles.userId],
  }),
  sessions: many(sessions),
  accounts: many(accounts),
  posts: many(posts),
  comments: many(comments),
  moodLogs: many(moodLogs),
  anxietyCheckins: many(anxietyCheckins),
  reactions: many(reactions),
  bookmarks: many(bookmarks),
  notifications: many(notifications),
  notificationPrefs: one(notificationPrefs, {
    fields: [users.id],
    references: [notificationPrefs.userId],
  }),
}));

export const userProfilesRelations = relations(userProfiles, ({ one }) => ({
  user: one(users, {
    fields: [userProfiles.userId],
    references: [users.id],
  }),
}));

export const postsRelations = relations(posts, ({ one, many }) => ({
  author: one(users, {
    fields: [posts.authorId],
    references: [users.id],
  }),
  comments: many(comments),
  reactions: many(reactions),
  bookmarks: many(bookmarks),
  postTags: many(postTags),
  crisisFlags: many(crisisFlags),
  reports: many(reports),
}));

export const commentsRelations = relations(comments, ({ one, many }) => ({
  post: one(posts, {
    fields: [comments.postId],
    references: [posts.id],
  }),
  author: one(users, {
    fields: [comments.authorId],
    references: [users.id],
  }),
  parent: one(comments, {
    fields: [comments.parentId],
    references: [comments.id],
    relationName: "replies",
  }),
  replies: many(comments, { relationName: "replies" }),
  votes: many(commentVotes),
}));

export const postTagsRelations = relations(postTags, ({ one }) => ({
  post: one(posts, {
    fields: [postTags.postId],
    references: [posts.id],
  }),
  tag: one(tags, {
    fields: [postTags.tagId],
    references: [tags.id],
  }),
}));

export const tagsRelations = relations(tags, ({ many }) => ({
  postTags: many(postTags),
}));

export const reactionsRelations = relations(reactions, ({ one }) => ({
  user: one(users, {
    fields: [reactions.userId],
    references: [users.id],
  }),
  post: one(posts, {
    fields: [reactions.postId],
    references: [posts.id],
  }),
}));

export const bookmarksRelations = relations(bookmarks, ({ one }) => ({
  user: one(users, {
    fields: [bookmarks.userId],
    references: [users.id],
  }),
  post: one(posts, {
    fields: [bookmarks.postId],
    references: [posts.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));

export const reportsRelations = relations(reports, ({ one }) => ({
  reporter: one(users, {
    fields: [reports.reporterId],
    references: [users.id],
  }),
}));

export const moderationActionsRelations = relations(
  moderationActions,
  ({ one }) => ({
    moderator: one(users, {
      fields: [moderationActions.moderatorId],
      references: [users.id],
    }),
    targetUser: one(users, {
      fields: [moderationActions.targetUserId],
      references: [users.id],
    }),
    report: one(reports, {
      fields: [moderationActions.reportId],
      references: [reports.id],
    }),
  }),
);

export const crisisFlagsRelations = relations(crisisFlags, ({ one }) => ({
  post: one(posts, {
    fields: [crisisFlags.postId],
    references: [posts.id],
  }),
  reviewedBy: one(users, {
    fields: [crisisFlags.reviewedById],
    references: [users.id],
  }),
}));

// ─────────────────────────────────────────────────────────────────────────────
// Type exports (inferred from schema)
// ─────────────────────────────────────────────────────────────────────────────

export type User = typeof users.$inferSelect;
export type UserProfile = typeof userProfiles.$inferSelect;
export type NewUserProfile = typeof userProfiles.$inferInsert;
export type Post = typeof posts.$inferSelect;
export type NewPost = typeof posts.$inferInsert;
export type Comment = typeof comments.$inferSelect;
export type NewComment = typeof comments.$inferInsert;
export type MoodLog = typeof moodLogs.$inferSelect;
export type NewMoodLog = typeof moodLogs.$inferInsert;
export type AnxietyCheckin = typeof anxietyCheckins.$inferSelect;
export type NewAnxietyCheckin = typeof anxietyCheckins.$inferInsert;
export type Tag = typeof tags.$inferSelect;
export type Resource = typeof resources.$inferSelect;
export type Reaction = typeof reactions.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
export type Report = typeof reports.$inferSelect;
export type ModerationAction = typeof moderationActions.$inferSelect;
export type CrisisFlag = typeof crisisFlags.$inferSelect;