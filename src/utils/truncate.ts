/**
 * Truncates a string to `maxLength` characters, appending an ellipsis.
 * Breaks at a word boundary if `wordBoundary` is true (default).
 *
 * @example
 * truncate("This is a long post title that should be cut", 30)
 * // "This is a long post title…"
 *
 * truncate("superlongwordwithnobreaks", 10, false)
 * // "superlongw…"
 */
export function truncate(
  text: string,
  maxLength: number,
  wordBoundary = true,
): string {
  if (text.length <= maxLength) return text;
  const trimmed = text.slice(0, maxLength);
  if (!wordBoundary) return trimmed + "…";
  // Step back to the last space
  const lastSpace = trimmed.lastIndexOf(" ");
  return (lastSpace > 0 ? trimmed.slice(0, lastSpace) : trimmed) + "…";
}

/**
 * Strips markdown syntax from a string for use in meta descriptions,
 * post card previews, and notification messages.
 *
 * Handles: **bold**, *italic*, # headings, [links](url), `code`, > blockquotes.
 * Not a full markdown parser — lightweight, client-safe.
 *
 * @example
 * stripMarkdown("**Hello** _world_ and [a link](https://example.com)")
 * // "Hello world and a link"
 */
export function stripMarkdown(text: string): string {
  return text
    .replace(/#{1,6}\s+/g, "")           // headings
    .replace(/\*\*(.+?)\*\*/g, "$1")     // bold
    .replace(/\*(.+?)\*/g, "$1")         // italic
    .replace(/_(.+?)_/g, "$1")           // italic underscore
    .replace(/\[(.+?)\]\(.+?\)/g, "$1") // links
    .replace(/`(.+?)`/g, "$1")           // inline code
    .replace(/^>\s+/gm, "")             // blockquotes
    .replace(/\n{2,}/g, " ")            // double newlines → space
    .replace(/\n/g, " ")                // single newlines → space
    .trim();
}

/**
 * Generates a text preview for a post card:
 * strips markdown, then truncates to `maxLength` chars (default 200).
 *
 * @example
 * postPreview("## My story\n\nI've been feeling **really** anxious lately...")
 * // "My story I've been feeling really anxious lately..."
 */
export function postPreview(content: string, maxLength = 200): string {
  return truncate(stripMarkdown(content), maxLength);
}

/**
 * Pluralises a word based on count.
 *
 * @example
 * pluralise(1, "comment")  // "1 comment"
 * pluralise(3, "comment")  // "3 comments"
 * pluralise(0, "reply", "replies") // "0 replies"
 */
export function pluralise(
  count: number,
  singular: string,
  plural?: string,
): string {
  const word = count === 1 ? singular : (plural ?? `${singular}s`);
  return `${count} ${word}`;
}

/**
 * Formats a reaction count for compact display:
 * < 1000 → "42"
 * ≥ 1000 → "1.2k"
 *
 * @example
 * compactCount(1234) // "1.2k"
 * compactCount(999)  // "999"
 */
export function compactCount(count: number): string {
  if (count < 1000) return String(count);
  return `${(count / 1000).toFixed(1)}k`;
}

/**
 * Returns initials from a display name or email.
 * Used as the Avatar fallback when no image is available.
 *
 * @example
 * getInitials("Alex Morgan")  // "AM"
 * getInitials("alex@example.com") // "A"
 * getInitials(undefined)      // "?"
 */
export function getInitials(name: string | null | undefined): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return (parts[0]?.[0] ?? "?").toUpperCase();
  return ((parts[0]?.[0] ?? "") + (parts[parts.length - 1]?.[0] ?? "")).toUpperCase();
}