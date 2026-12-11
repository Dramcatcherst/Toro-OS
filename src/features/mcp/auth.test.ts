import { Buffer } from "node:buffer";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { verifyToroMcpBearerToken } from "./auth";

const resourceUrl = "https://synthetic-toro.invalid/api/mcp";
const issuer = "https://synthetic.supabase.invalid/auth/v1";
const userId = "11111111-1111-4111-8111-111111111111";
const now = 1_797_000_000;
const request = new Request(resourceUrl);
const user = {
  id: userId,
  aud: "authenticated",
  role: "authenticated",
  email: "synthetic@example.invalid",
  app_metadata: {},
  user_metadata: {},
  created_at: "2026-10-01T00:00:00Z",
};

// The provider response is controlled; the Supabase client, verifier and TORO
// authorization boundary are real. These are synthetic tokens, not credentials.
function tokenWith(claims: Record<string, unknown> = {}) {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(JSON.stringify({
    iss: issuer,
    sub: userId,
    aud: resourceUrl,
    exp: now + 600,
    client_id: "synthetic-oauth-client",
    ...claims,
  })).toString("base64url");
  return `${header}.${payload}.synthetic-signature`;
}

beforeEach(() => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "internal");
  vi.stubEnv("TORO_MCP_ENABLED", "true");
  vi.stubEnv("TORO_MCP_RESOURCE_URL", resourceUrl);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://synthetic.supabase.invalid");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "synthetic-public-key");
  vi.spyOn(Date, "now").mockReturnValue(now * 1000);
  vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockImplementation(async () => Response.json(user)));
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("MCP OAuth resource binding", () => {
  it("denies a token rejected by the real Supabase verifier", async () => {
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockImplementation(async () =>
      Response.json({ code: "bad_jwt", message: "Invalid token" }, { status: 401 })));
    await expect(verifyToroMcpBearerToken(request, tokenWith())).resolves.toBeUndefined();
  });

  it("denies an absent bearer token", async () => {
    await expect(verifyToroMcpBearerToken(request)).resolves.toBeUndefined();
  });

  it.each([
    ["another resource", { aud: "https://other.invalid/api/mcp" }],
    ["generic Supabase audience", { aud: "authenticated" }],
    ["missing audience", { aud: undefined }],
    ["non-exact resource path", { aud: `${resourceUrl}/` }],
    ["audience array for another resource", { aud: ["authenticated", "https://other.invalid/api/mcp"] }],
    ["malformed audience array", { aud: [resourceUrl, 7] }],
    ["another issuer", { iss: "https://other.supabase.invalid/auth/v1" }],
    ["missing issuer", { iss: undefined }],
    ["non-exact issuer", { iss: `${issuer}/` }],
    ["another subject", { sub: "22222222-2222-4222-8222-222222222222" }],
    ["missing subject", { sub: undefined }],
    ["expired token", { exp: now - 1 }],
    ["expiration boundary", { exp: now }],
    ["missing expiration", { exp: undefined }],
    ["non-numeric expiration", { exp: String(now + 600) }],
    ["future validity", { nbf: now + 1 }],
    ["malformed validity", { nbf: "later" }],
    ["missing OAuth client", { client_id: undefined }],
    ["blank OAuth client", { client_id: "  " }],
    ["non-string OAuth client", { client_id: 42 }],
  ])("denies provider-verified credentials with %s", async (_reason, claims) => {
    await expect(verifyToroMcpBearerToken(request, tokenWith(claims))).resolves.toBeUndefined();
  });

  it.each([
    ["missing resource configuration", "TORO_MCP_RESOURCE_URL", ""],
    ["disabled MCP", "TORO_MCP_ENABLED", "false"],
    ["missing Supabase URL", "NEXT_PUBLIC_SUPABASE_URL", ""],
  ])("denies access with %s", async (_reason, name, value) => {
    vi.stubEnv(name, value);
    await expect(verifyToroMcpBearerToken(request, tokenWith())).resolves.toBeUndefined();
  });

  it("returns only the validated actor, actual OAuth client and token lifetime", async () => {
    const token = tokenWith({ nbf: now, scope: "openid profile" });
    const result = await verifyToroMcpBearerToken(request, token);

    expect(result).toMatchObject({
      token,
      clientId: "synthetic-oauth-client",
      scopes: ["openid", "profile"],
      expiresAt: now + 600,
      extra: { userId },
    });
    expect(result?.resource?.href).toBe(resourceUrl);
    expect(result?.extra).not.toHaveProperty("email");
  });

  it("accepts a valid audience list without inventing an unsupported OAuth scope", async () => {
    const result = await verifyToroMcpBearerToken(request, tokenWith({
      aud: ["authenticated", resourceUrl],
    }));

    expect(result?.clientId).toBe("synthetic-oauth-client");
    expect(result?.scopes).toEqual([]);
    expect(result?.resource?.href).toBe(resourceUrl);
  });
});
