/**
 * Strictly validates that a URL uses http: or https: to block javascript:/data:/vbscript: URIs.
 */
export function toSafeHttpUrl(raw?: string | null): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Validates that a post-auth redirect target is strictly same-origin relative path.
 * Blocks protocol-relative (//evil.com), backslash normalization (/\evil.com), and control chars.
 */
export function isSafeRedirect(path: unknown): path is string {
  if (typeof path !== "string") return false;
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) {
    return false;
  }
  if (/[\u0000-\u001f\u007f]/.test(path)) {
    return false;
  }
  try {
    const parsed = new URL(path, "https://authin.invalid");
    return parsed.origin === "https://authin.invalid";
  } catch {
    return false;
  }
}

const SAFE_AVATAR_DATA_URI = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;

/**
 * Allows only raster data URIs (png/jpeg/webp) or valid https:// URLs for user avatars.
 * Blocks image/svg+xml and arbitrary protocols.
 */
export function isSafeAvatarUrl(raw?: string | null): boolean {
  if (!raw || typeof raw !== "string") return false;
  const trimmed = raw.trim();
  if (SAFE_AVATAR_DATA_URI.test(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}
