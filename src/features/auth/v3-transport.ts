// V3 transport: only the canonical project; never forward passwords or follow redirects.
export const V3_ORIGIN = "https://abtyrbqlqbsastmridzp.supabase.co";
export type V3State = "verified" | "second_factor_required" | "denied" | "unavailable";
export function canonicalV3Token(token: unknown): token is string {
  return typeof token === "string" && token.length <= 16384 && /^[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+$/.test(token);
}
export async function verifyV3Transport(origin: string, key: string, token: unknown, transport: typeof fetch = fetch): Promise<V3State> {
  if (origin !== V3_ORIGIN || !key || !canonicalV3Token(token)) return "denied";
  try {
    const response = await transport(V3_ORIGIN + "/functions/v1/toro-access-v1", {
      method: "POST", headers: { Authorization: "Bearer " + token, apikey: key },
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(10000),
    });
    const body: unknown = await response.json();
    const state = body && typeof body === "object" && "state" in body ? body.state : null;
    if (response.status === 200 && state === "verified") return "verified";
    if (response.status === 403 && state === "second_factor_required") return "second_factor_required";
    return response.status >= 500 ? "unavailable" : "denied";
  } catch { return "unavailable"; }
}
