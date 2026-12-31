const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_REGEX = /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\d{2,4})[\s.-]?\d{3,4}[\s.-]?\d{3,4}\b/g;

/**
 * Redacts obvious personal contact identifiers (emails and phone numbers)
 * before sending resume text to third-party or free-tier LLM APIs.
 */
export function scrubPII(text: string): string {
  if (!text) return "";
  return text
    .replace(EMAIL_REGEX, "[REDACTED_EMAIL]")
    .replace(PHONE_REGEX, (match) => {
      // Avoid redacting simple year ranges like "2020-2024"
      const digits = match.replace(/\D/g, "");
      if (digits.length < 9) return match;
      return "[REDACTED_PHONE]";
    });
}
