// @ts-check

/** @type {Record<string, string>} */
const HTML_ESCAPE_MAP = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
};

/**
 * Escapes untrusted strings before interpolating into HTML templates.
 * @param {unknown} value
 * @returns {string}
 */
export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => HTML_ESCAPE_MAP[ch] ?? ch);
}

/**
 * Strips ASCII control characters (except newlines/tabs when allowed) and trims.
 * @param {unknown} value
 * @param {{ maxLength?: number, allowNewlines?: boolean }} [options]
 * @returns {string}
 */
export function sanitizeText(value, options = {}) {
  const { maxLength = 2000, allowNewlines = false } = options;
  let text = String(value ?? "");
  text = allowNewlines
    ? text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    : text.replace(/[\u0000-\u001F\u007F]/g, " ");
  text = allowNewlines ? text.replace(/\r\n/g, "\n") : text.replace(/\s+/g, " ");
  return text.trim().slice(0, maxLength);
}

/**
 * Validates that a URL uses an allowed safe protocol (prevents javascript: XSS).
 * @param {unknown} url
 * @param {string} [fallback]
 * @returns {string}
 */
export function safeUrl(url, fallback = "#") {
  const raw = String(url ?? "").trim();
  if (!raw) return fallback;
  if (raw.startsWith("#") || (raw.startsWith("/") && !raw.startsWith("//"))) return raw;
  try {
    const parsed = new URL(raw, window.location.origin);
    if (["http:", "https:", "mailto:"].includes(parsed.protocol)) {
      return raw;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

/**
 * Checks whether an email address is syntactically reasonable.
 * @param {string} email
 * @returns {boolean}
 */
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) && email.trim().length <= 254;
}
