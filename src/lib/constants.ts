// ─────────────────────────────────────────────────────────────────────────────
// Constants shared between server (routers) and client (forms, UI labels)
// Import from here — never hardcode magic strings elsewhere.
// ─────────────────────────────────────────────────────────────────────────────

// ── Mood scale ────────────────────────────────────────────────────────────────

export const MOOD_MIN = 1;
export const MOOD_MAX = 10;

export const MOOD_LABELS: Record<number, string> = {
  1: "Very low",
  2: "Low",
  3: "Struggling",
  4: "Below average",
  5: "Neutral",
  6: "Okay",
  7: "Good",
  8: "Pretty good",
  9: "Great",
  10: "Excellent",
};

/**
 * Returns Tailwind className string for mood badges.
 * Uses CSS variable-based colors from globals.css — works on dark surfaces.
 * mood 1–3  → danger red
 * mood 4–5  → warning amber
 * mood 6–7  → info blue
 * mood 8–10 → accent green
 */
export function moodColor(mood: number): string {
  if (mood <= 3)
    return "text-[var(--color-danger)] bg-[color-mix(in_oklch,var(--color-danger)_12%,transparent)]";
  if (mood <= 5)
    return "text-[var(--color-warning)] bg-[color-mix(in_oklch,var(--color-warning)_12%,transparent)]";
  if (mood <= 7)
    return "text-[var(--color-info)] bg-[color-mix(in_oklch,var(--color-info)_12%,transparent)]";
  return "text-[var(--green-300)] bg-[color-mix(in_oklch,var(--green-400)_12%,transparent)]";
}

/**
 * Returns a raw hex color for a mood value.
 * Recharts does not understand Tailwind classes or CSS vars — use this
 * for stroke/fill props on Area, Line, Bar, and Dot components.
 */
export function moodHex(mood: number): string {
  if (mood <= 3) return "#c0392b";
  if (mood <= 5) return "#d4872a";
  if (mood <= 7) return "#2e86c1";
  return "#6aad2a";
}

// ── Anxiety scale ─────────────────────────────────────────────────────────────

export const ANXIETY_MIN = 1;
export const ANXIETY_MAX = 5;

export const ANXIETY_LABELS: Record<number, string> = {
  1: "Minimal",
  2: "Mild",
  3: "Moderate",
  4: "Severe",
  5: "Extreme",
};

/**
 * Hex color per anxiety level for Recharts fills and UI indicators.
 * Matches the --anxiety-N variables in globals.css exactly.
 */
export const ANXIETY_COLORS: Record<number, string> = {
  1: "#6aad2a",
  2: "#a8c520",
  3: "#d4872a",
  4: "#c0562b",
  5: "#c0392b",
};

export const ANXIETY_TRIGGERS = [
  "sleep",
  "work",
  "social",
  "health",
  "finances",
  "family",
  "relationships",
  "school",
  "news",
  "unknown",
] as const;

export type AnxietyTrigger = (typeof ANXIETY_TRIGGERS)[number];

export const ANXIETY_TRIGGER_LABELS: Record<AnxietyTrigger, string> = {
  sleep:         "Sleep",
  work:          "Work",
  social:        "Social situations",
  health:        "Health",
  finances:      "Finances",
  family:        "Family",
  relationships: "Relationships",
  school:        "School / Study",
  news:          "News & world events",
  unknown:       "Not sure",
};

// ── Post categories ───────────────────────────────────────────────────────────

export const POST_CATEGORIES = [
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
] as const;

export type PostCategory = (typeof POST_CATEGORIES)[number];

export const POST_CATEGORY_LABELS: Record<PostCategory, string> = {
  anxiety:       "Anxiety",
  depression:    "Depression",
  grief:         "Grief & Loss",
  trauma:        "Trauma",
  recovery:      "Recovery",
  relationships: "Relationships",
  self_care:     "Self-care",
  medication:    "Medication",
  therapy:       "Therapy",
  general:       "General",
};

/**
 * Lucide icon name per category.
 * Import dynamically in CategoryBadge.tsx via lucide-react.
 * Names must match exact Lucide export identifiers.
 */
export const POST_CATEGORY_ICONS: Record<PostCategory, string> = {
  anxiety:       "Wind",
  depression:    "CloudRain",
  grief:         "Heart",
  trauma:        "Shield",
  recovery:      "Sprout",
  relationships: "Users",
  self_care:     "Flower2",
  medication:    "Pill",
  therapy:       "MessageCircle",
  general:       "MessageSquare",
};

// ── Reaction types ────────────────────────────────────────────────────────────

export const REACTION_TYPES = [
  "support",
  "hug",
  "relate",
  "strength",
  "hopeful",
] as const;

export type ReactionType = (typeof REACTION_TYPES)[number];

export const REACTION_LABELS: Record<ReactionType, string> = {
  support:  "I support you",
  hug:      "Sending a hug",
  relate:   "I relate to this",
  strength: "You have strength",
  hopeful:  "Feeling hopeful",
};

export const REACTION_EMOJI: Record<ReactionType, string> = {
  support:  "🤝",
  hug:      "🤗",
  relate:   "💙",
  strength: "💪",
  hopeful:  "🌱",
};

/**
 * Hex color per reaction type.
 * Used for the active-state ring / background in ReactionBar.tsx.
 * Matches --color-reaction-* in globals.css.
 */
export const REACTION_COLORS: Record<ReactionType, string> = {
  support:  "#6aad2a",
  hug:      "#d4872a",
  relate:   "#2e86c1",
  strength: "#8e44ad",
  hopeful:  "#27ae60",
};

// ── User roles ────────────────────────────────────────────────────────────────

export const USER_ROLES = ["user", "moderator", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const ROLE_LABELS: Record<UserRole, string> = {
  user:      "Member",
  moderator: "Moderator",
  admin:     "Admin",
};

/**
 * Badge class strings per role — CSS-var based, dark-mode safe.
 * Used in UserAvatar tooltip, UserTable, profile header.
 */
export const ROLE_COLORS: Record<UserRole, string> = {
  user:
    "text-[var(--text-secondary)] bg-[var(--surface-3)]",
  moderator:
    "text-[var(--green-300)] bg-[color-mix(in_oklch,var(--green-400)_15%,transparent)]",
  admin:
    "text-[var(--color-warning)] bg-[color-mix(in_oklch,var(--color-warning)_15%,transparent)]",
};

// ── Report reasons ────────────────────────────────────────────────────────────

export const REPORT_REASONS = [
  "spam",
  "harmful_content",
  "harassment",
  "crisis_concern",
  "misinformation",
  "other",
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number];

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  spam:            "Spam or off-topic",
  harmful_content: "Harmful content",
  harassment:      "Harassment or bullying",
  crisis_concern:  "I'm concerned about this person",
  misinformation:  "Dangerous misinformation",
  other:           "Other",
};

// ── Resource categories ───────────────────────────────────────────────────────

export const RESOURCE_CATEGORIES = [
  "crisis",
  "anxiety",
  "depression",
  "grief",
  "therapy",
  "self_care",
  "medication",
  "community",
  "hotline",
] as const;

export type ResourceCategory = (typeof RESOURCE_CATEGORIES)[number];

export const RESOURCE_CATEGORY_LABELS: Record<ResourceCategory, string> = {
  crisis:     "Crisis support",
  anxiety:    "Anxiety",
  depression: "Depression",
  grief:      "Grief",
  therapy:    "Find a therapist",
  self_care:  "Self-care",
  medication: "Medication",
  community:  "Community",
  hotline:    "Hotline",
};

export const RESOURCE_CATEGORY_ICONS: Record<ResourceCategory, string> = {
  crisis:     "AlertTriangle",
  anxiety:    "Wind",
  depression: "CloudRain",
  grief:      "Heart",
  therapy:    "MessageCircle",
  self_care:  "Flower2",
  medication: "Pill",
  community:  "Users",
  hotline:    "Phone",
};

// ── Crisis detection keywords ─────────────────────────────────────────────────
// Server-side only — used in post.ts router before every insert.
// Keep intentional: too broad = false positives, too narrow = missed flags.

export const CRISIS_KEYWORDS_HIGH = [
  "suicide",
  "suicidal",
  "kill myself",
  "end my life",
  "want to die",
  "don't want to live",
  "no reason to live",
];

export const CRISIS_KEYWORDS_MEDIUM = [
  "self harm",
  "self-harm",
  "cutting myself",
  "hurt myself",
  "overdose",
  "harming myself",
];

export const CRISIS_KEYWORDS_LOW = [
  "hopeless",
  "worthless",
  "can't go on",
  "give up on life",
];

export type CrisisSeverity = "low" | "medium" | "high" | "critical";

/**
 * Scans post content and returns severity if crisis keywords are detected,
 * along with which keywords matched. Returns null if no match.
 */
export function detectCrisis(content: string): {
  severity: CrisisSeverity;
  matchedKeywords: string[];
} | null {
  const lower = content.toLowerCase();

  const highMatches = CRISIS_KEYWORDS_HIGH.filter((kw) => lower.includes(kw));
  if (highMatches.length > 0) {
    return {
      severity: highMatches.length >= 2 ? "critical" : "high",
      matchedKeywords: highMatches,
    };
  }

  const medMatches = CRISIS_KEYWORDS_MEDIUM.filter((kw) => lower.includes(kw));
  if (medMatches.length > 0) {
    return { severity: "medium", matchedKeywords: medMatches };
  }

  const lowMatches = CRISIS_KEYWORDS_LOW.filter((kw) => lower.includes(kw));
  if (lowMatches.length > 0) {
    return { severity: "low", matchedKeywords: lowMatches };
  }

  return null;
}

// ── Pagination defaults ───────────────────────────────────────────────────────

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 50;

// ── Content limits ────────────────────────────────────────────────────────────

export const LIMITS = {
  POST_TITLE_MAX:     200,
  POST_CONTENT_MAX:   10_000,
  COMMENT_CONTENT_MAX:2_000,
  BIO_MAX:            300,
  DISPLAY_NAME_MAX:   50,
  REPORT_DETAILS_MAX: 500,
  TAG_NAME_MAX:       40,
  TAGS_PER_POST:      5,
} as const;

// ── Nav items ─────────────────────────────────────────────────────────────────
// Single source of truth for Sidebar.tsx and MobileNav.tsx.
// Icon strings are Lucide export names — resolved at component level.

export const NAV_ITEMS = [
  { href: "/forum",         label: "Forum",      icon: "MessageSquare"   },
  { href: "/dashboard",     label: "Dashboard",  icon: "LayoutDashboard" },
  { href: "/resources",     label: "Resources",  icon: "BookOpen"        },
  { href: "/notifications", label: "Alerts",     icon: "Bell"            },
] as const;

export const MOD_NAV_ITEMS = [
  { href: "/moderation",            label: "Reports",   icon: "Flag"          },
  { href: "/moderation/crisis",     label: "Crisis",    icon: "AlertTriangle" },
  { href: "/moderation/users",      label: "Users",     icon: "Users"         },
  { href: "/moderation/resources",  label: "Resources", icon: "CheckSquare"   },
] as const;