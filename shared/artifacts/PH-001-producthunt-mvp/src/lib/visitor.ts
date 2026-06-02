/**
 * Visitor ID generation (three-layer strategy):
 * 1. localStorage UUID — persistent across sessions
 * 2. IP suffix — collected server-side, appended client-side
 * 3. SHA-256 hash of combined string
 *
 * In MVP, we use localStorage UUID + a stable salt.
 * IP suffix integration is a future enhancement.
 */

function generateUUID(): string {
  // crypto.randomUUID() is available in all modern browsers
  return crypto.randomUUID();
}

async function sha256(message: string): Promise<string> {
  if (crypto.subtle) {
    // Secure context (HTTPS)
    const data = new TextEncoder().encode(message);
    const hash = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  // Fallback for non-secure context (HTTP)
  let hash = 0;
  for (let i = 0; i < message.length; i++) {
    const char = message.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return Math.abs(hash).toString(16).padStart(64, "0");
}

const STORAGE_KEY = "launchpad_visitor_id";

export async function getVisitorId(): Promise<string> {
  // 1. Check localStorage for an existing UUID
  let uuid = localStorage.getItem(STORAGE_KEY);

  if (!uuid) {
    uuid = generateUUID();
    localStorage.setItem(STORAGE_KEY, uuid);
  }

  // 2. Hash it with a salt for privacy
  const salt = "launchpad-v1";
  const hashed = await sha256(`${salt}:${uuid}`);

  // Return first 16 chars for a reasonable identifier
  return hashed.slice(0, 16);
}
