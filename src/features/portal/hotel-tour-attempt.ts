// Stores only an opaque attempt ID under a digest of the actor and submitted fields.
export async function tourAttempt(
  scope: readonly unknown[],
  previous: { key: string; id: string } | null,
) {
  const bytes = new TextEncoder().encode(JSON.stringify(scope));
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  const key = "toro.tour." + Array.from(hash, (byte) => byte.toString(16).padStart(2, "0")).join("");
  if (previous?.key === key) return previous;
  let id: string | null = null;
  try {
    id = sessionStorage.getItem(key);
  } catch {
    /* Keep the active form usable without browser storage. */
  }
  if (!id) {
    id = crypto.randomUUID();
    try {
      sessionStorage.setItem(key, id);
    } catch {
      /* The active form retains the same attempt in memory. */
    }
  }
  return { key, id };
}

export function forgetTourAttempt(attempt: { key: string } | null) {
  if (attempt)
    try {
      sessionStorage.removeItem(attempt.key);
    } catch {
      /* Session storage is optional. */
    }
}
