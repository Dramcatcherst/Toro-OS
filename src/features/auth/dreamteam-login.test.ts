import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ToroResolvedContext } from "@/features/context/types";

const mocks = vi.hoisted(() => ({ server: vi.fn(), sdk: vi.fn(), context: vi.fn(), fetch: vi.fn() }));
vi.mock("@supabase/supabase-js", () => ({ createClient: mocks.server }));
vi.mock("@supabase/ssr", () => ({ createServerClient: mocks.sdk }));
vi.mock("@/features/context/resolver", () => ({ resolveToroContextWithSupabase: mocks.context }));
import { dreamTeamLogin } from "./dreamteam-login";

const origin = "https://toro.invalid";
const cookie = "sb-abtyrbqlqbsastmridzp-auth-token";
const signIn = vi.fn(), rpc = vi.fn(), eq = vi.fn();
const mfa = { getAuthenticatorAssuranceLevel: vi.fn(), listFactors: vi.fn(), challengeAndVerify: vi.fn() };
const client = { auth: { mfa, signInWithPassword: signIn, signOut: vi.fn() } };
const credentials = { identifier: "synthetic-user", password: "Synthetic-password-fixture", nextPath: "/portal" };
const context: ToroResolvedContext = { userId: "00000000-0000-4000-8000-000000000001", email: null,
  displayName: "Synthetic", mode: "organization", orgId: "00000000-0000-4000-8000-0000000000aa",
  membership: { orgId: "00000000-0000-4000-8000-0000000000aa", membershipId: null, membershipType: null,
    status: "active", roles: ["GERENCIA"], employeeId: null, source: "legacy_user_roles" },
  availableOrgIds: ["00000000-0000-4000-8000-0000000000aa"], allowedDataScopes: ["work_org"], allowedTools: [],
  canUsePersonalVault: false, canUseOrganizationData: true, requiresContextChoice: false };

function request(body: unknown = credentials, headers: Record<string, string> = {}, method = "POST") {
  return new Request(`${origin}/api/auth/login`, { method,
    headers: { origin, "content-type": "application/json", ...headers },
    ...(["GET", "HEAD"].includes(method) ? {} : { body: JSON.stringify(body) }) });
}
async function failure(response: Response, status: number) {
  expect(response.status).toBe(status);
  expect(response.headers.get("cache-control")).toBe("private, no-store, max-age=0");
  expect(response.headers.get("set-cookie")).toBeNull();
  const body = JSON.stringify(await response.json());
  expect(body).not.toContain(credentials.identifier);
  expect(body).not.toContain(credentials.password);
  expect(body).not.toContain("synthetic-fresh-cookie");
  expect(body).not.toContain("private-upstream-detail");
}
beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "portal");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://abtyrbqlqbsastmridzp.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "synthetic-public-config");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", undefined);
  vi.stubGlobal("fetch", mocks.fetch);
  vi.stubEnv("AUTH_FINGERPRINT_SECRET","test");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY","test");
  rpc.mockResolvedValue({data:{allowed:true}});
  mfa.getAuthenticatorAssuranceLevel.mockResolvedValue({data:{currentLevel:"aal1",nextLevel:"aal1"}});
  mfa.listFactors.mockResolvedValue({data:{totp:[{id:"fixture",status:"verified"}]}});
  const row = {eq,is:()=>row,in:()=>row,limit:async()=>({data:[]}),maybeSingle:async()=>({data:{id:context.userId}})};
  eq.mockReturnValue(row);
  mocks.server.mockReturnValue({rpc,from:()=>({select:()=>row}),auth:{admin:{getUserById:async()=>({data:{user:{id:context.userId,email:"test@example.org"}}})}}});
  signIn.mockImplementation(async()=>{
    mocks.sdk.mock.calls[0][2].cookies.setAll([{name:cookie,value:"synthetic-fresh-cookie"}]);
    return {data:{user:{id:context.userId}}};
  });
  mocks.sdk.mockReturnValue(client); mocks.context.mockResolvedValue(context);
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("TORO direct login", () => {
  it("uses the authoritative fixed destination and forwards neither an existing session nor caller-controlled headers", async () => {
    const response = await dreamTeamLogin(request(credentials, {
      cookie: `${cookie}.2=old-portal-chunk; unrelated=fixture`, authorization: "Bearer caller-fixture",
      "x-forwarded-for": "192.0.2.10", "user-agent": "caller-agent", "x-provider": "https://attacker.invalid",
    }));
    expect(response.status).toBe(200);
    expect(mocks.fetch).not.toHaveBeenCalled();
    expect(mocks.sdk.mock.calls[0][0]).toBe("https://abtyrbqlqbsastmridzp.supabase.co");
    expect(signIn).toHaveBeenCalledWith({ email:"test@example.org",password:credentials.password });
    expect(mocks.context).toHaveBeenCalledWith(client, {}, undefined, expect.any(Function));
    expect(await response.json()).toEqual({ ok: true, nextPath: "/portal" });
    expect(response.headers.get("cache-control")).toBe("private, no-store, max-age=0");
    const issued = response.cookies.getAll();
    expect(issued.find(item => item.name === cookie)).toMatchObject({ value: "synthetic-fresh-cookie", path: "/", secure: true, sameSite: "lax", httpOnly: false, maxAge: 43200 });
    expect(issued.find(item => item.name === cookie)?.domain).toBeUndefined();
    expect(issued.find(item => item.name === `${cookie}.2`)).toMatchObject({ value: "", maxAge: 0 });
    expect(issued.some(item => item.name === "unrelated")).toBe(false);
  });

  it("uses only matching provider cookies, accepts refresh updates, and never exposes them through JSON", async () => {
    signIn.mockImplementationOnce(async()=>{
      mocks.sdk.mock.calls[0][2].cookies.setAll([{name:cookie+".0",value:"synthetic-part0"},{name:cookie+".1",value:"synthetic-part1"},{name:"foreign",value:"ignored"}]);
      return {data:{user:{id:context.userId}}};
    });
    mocks.context.mockImplementation(async () => {
      const options = mocks.sdk.mock.calls[0][2];
      expect(options.cookies.getAll()).toEqual([{ name: `${cookie}.0`, value: "synthetic-part0" }, { name: `${cookie}.1`, value: "synthetic-part1" }]);
      options.cookies.setAll([{ name: `${cookie}.0`, value: "synthetic-refreshed" }, { name: "foreign", value: "ignored" }]);
      return context;
    });
    const response = await dreamTeamLogin(request());
    expect(response.cookies.get(`${cookie}.0`)?.value).toBe("synthetic-refreshed");
    expect(response.cookies.get("foreign")).toBeUndefined();
    expect(JSON.stringify(await response.json())).not.toContain("synthetic-part");
  });

  it("preserves an existing password exactly and normalizes usernames locally", async () => {
    await dreamTeamLogin(request({ ...credentials, identifier: " Synthetic-USER ", password: "  existing-password  " }));
    expect(eq).toHaveBeenCalledWith("username","synthetic-user");
    expect(signIn).toHaveBeenCalledWith({email:"test@example.org",password:"  existing-password  "});
  });

  it.each([undefined, "internal", "PORTAL"])("rejects deployment mode %s before provider I/O", async mode => {
    vi.stubEnv("TORO_DEPLOYMENT_MODE", mode);
    await failure(await dreamTeamLogin(request()), 404); expect(mocks.fetch).not.toHaveBeenCalled();
  });
  it.each([{ origin: "https://attacker.invalid" }, { origin: "" }, { "content-type": "text/plain" }, { "Next-Action": "fixture" }] as Record<string, string>[])("rejects origin/media/action boundary %j before I/O", async headers => {
    await failure(await dreamTeamLogin(request(credentials, headers)), 403); expect(mocks.fetch).not.toHaveBeenCalled();
  });
  it("rejects non-POST calls", async () => {
    await failure(await dreamTeamLogin(request(undefined, {}, "GET")), 403); expect(mocks.fetch).not.toHaveBeenCalled();
  });
  it.each([{ ...credentials, password: "" }, { ...credentials, identifier: "a" }, { ...credentials, provider: "https://attacker.invalid" }, { ...credentials, nextPath: "x".repeat(2100) }])("rejects malformed/extra/oversized input without I/O", async body => {
    await failure(await dreamTeamLogin(request(body)), 400); expect(mocks.fetch).not.toHaveBeenCalled();
  });
  it("checks canonical Supabase origin before forwarding credentials", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://other-project.supabase.co");
    await failure(await dreamTeamLogin(request()), 503); expect(mocks.fetch).not.toHaveBeenCalled();
  });
  it("does not return a session before the second factor",async()=>{
    mfa.getAuthenticatorAssuranceLevel.mockResolvedValue({data:{currentLevel:"aal1",nextLevel:"aal2"}});
    const response = await dreamTeamLogin(request());
    expect(response.status).toBe(401);
    expect(response.headers.get("set-cookie")).toBeNull();
    expect(await response.json()).toEqual({requiresOtp:true});
    expect(mocks.context).not.toHaveBeenCalled();
  });
  it.each(["wrong","insufficient","verified"])("checks TOTP and session assurance: %s",async mode=>{
    mfa.getAuthenticatorAssuranceLevel.mockResolvedValueOnce({data:{currentLevel:"aal1",nextLevel:"aal2"}})
      .mockResolvedValue({data:{currentLevel:mode==="verified"?"aal2":"aal1",nextLevel:"aal2"}});
    mfa.challengeAndVerify.mockResolvedValue({error:mode==="wrong"?{}:null});
    const response = await dreamTeamLogin(request({...credentials,otp:"123456"}));
    if(mode==="verified") expect(response.status).toBe(200);
    else await failure(response,mode==="wrong"?401:403);
  });
  it("blocks a rate-limited request before authentication", async()=>{
    rpc.mockResolvedValueOnce({data:{allowed:false}});
    await failure(await dreamTeamLogin(request()),429);
    expect(signIn).not.toHaveBeenCalled();
  });
  it("fails closed when directory is unavailable",async()=>{
    mocks.server.mockImplementationOnce(()=>{throw new Error("private-upstream-detail")});
    await failure(await dreamTeamLogin(request()),503);
  });
  it.each([null,{id:"wrong"},{id:context.userId,app_metadata:{force_password_change:true}}])("rejects missing, mismatched or reset identities %j",async user=>{
    signIn.mockImplementationOnce(async()=>{
      mocks.sdk.mock.calls[0][2].cookies.setAll([{name:cookie,value:"synthetic-fresh-cookie"}]);
      return {data:{user}};
    });
    await failure(await dreamTeamLogin(request()),401);
    expect(mocks.context).not.toHaveBeenCalled();
  });
  it("does not issue cookies when canonical identity/session/role verification rejects the fresh session", async () => {
    mocks.context.mockResolvedValue(null);
    await failure(await dreamTeamLogin(request()), 403);
  });
  it("identifies a post-password verification failure without blaming the password or leaking provider/account details", async () => {
    const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
    mocks.context.mockImplementation(async (_client, _request, _token, diagnose) => {
      diagnose("auth_identity");
      return null;
    });
    const response = await dreamTeamLogin(request());
    expect(response.status).toBe(403);
    const body = await response.json();
    expect(body.error).toContain("La contraseña fue aceptada");
    expect(body.error).toContain("PV01");
    expect(JSON.stringify(body)).not.toContain(credentials.identifier);
    expect(response.headers.get("set-cookie")).toBeNull();
    expect(warning).toHaveBeenCalledExactlyOnceWith("[TORO portal login] verification failed", { code: "PV01" });
    warning.mockRestore();
  });
  it("retains explicit multi-organization choice instead of selecting an organization", async () => {
    mocks.context.mockResolvedValue({ ...context, orgId: null, membership: null, requiresContextChoice: true, canUseOrganizationData: false });
    const response = await dreamTeamLogin(request({ ...credentials, nextPath: "/\\attacker.invalid" }));
    expect(await response.json()).toEqual({ ok: true, nextPath: "/my-toro" });
  });

  it.each([`/my-toro?search=${"a".repeat(300)}`, "/settings", "/api/auth/login", 42])("normalizes an unusable next destination without rejecting credentials: %j", async nextPath => {
    const response = await dreamTeamLogin(request({ ...credentials, nextPath }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, nextPath: "/my-toro" });
  });

  it("bounds canonical verification within the same login budget and cancels its transport", async () => {
    vi.useFakeTimers();
    let transportSignal: AbortSignal | undefined;
    mocks.fetch.mockImplementation((_url, options) => {
      transportSignal = options?.signal;
      return new Promise((_resolve, reject) => options?.signal?.addEventListener("abort", () => reject(new Error("synthetic timeout")), { once: true }));
    });
    mocks.sdk.mockImplementation((_url, _key, options) => ({ ...client, verify: () => (options.global?.fetch ?? fetch)("https://abtyrbqlqbsastmridzp.supabase.co/auth/v1/user") }));
    mocks.context.mockImplementation(async client => { await client.verify(); return context; });
    let response: Awaited<ReturnType<typeof dreamTeamLogin>> | undefined;
    const pending = dreamTeamLogin(request()).then(value => { response = value; });
    await vi.advanceTimersByTimeAsync(10_001);
    expect(response?.status).toBe(503);
    expect(transportSignal?.aborted).toBe(true);
    await pending;
    await failure(response!, 503);
  });

  it("times out an unfinished request body and cancels the reader without forwarding credentials", async () => {
    vi.useFakeTimers();
    const cancel = vi.fn();
    const body = new ReadableStream<Uint8Array>({ cancel });
    const slowRequest = new Request(`${origin}/api/auth/login`, { method: "POST", headers: { origin, "content-type": "application/json" }, body, duplex: "half" } as RequestInit);
    let response: Awaited<ReturnType<typeof dreamTeamLogin>> | undefined;
    const pending = dreamTeamLogin(slowRequest).then(value => { response = value; });
    await vi.advanceTimersByTimeAsync(10_001);
    expect(response?.status).toBe(503);
    expect(cancel).toHaveBeenCalled();
    expect(mocks.fetch).not.toHaveBeenCalled();
    await pending;
  });
});
