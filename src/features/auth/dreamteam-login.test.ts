import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ToroResolvedContext } from "@/features/context/types";

const mocks = vi.hoisted(() => ({ sdk: vi.fn(), context: vi.fn(), fetch: vi.fn() }));
vi.mock("@supabase/ssr", () => ({ createServerClient: mocks.sdk }));
vi.mock("@/features/context/resolver", () => ({ resolveToroContextWithSupabase: mocks.context }));
import { DREAMTEAM_LOGIN_ENDPOINT, dreamTeamLogin, changePortalPassword } from "./dreamteam-login";

const origin = "https://toro.invalid";
const cookie = "sb-abtyrbqlqbsastmridzp-auth-token";
const client = { fixture: "fresh-client" };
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
function upstream({ status = 200, body = JSON.stringify({ ok: true, nextPath: "/" }), cookies = [`${cookie}=synthetic-fresh-cookie; Path=/; Domain=dream-team-public.vercel.app; SameSite=None`], retryAfter }: {
  status?: number; body?: string; cookies?: string[]; retryAfter?: string;
} = {}) {
  const headers = new Headers({ "content-type": "application/json" });
  for (const value of cookies) headers.append("set-cookie", value);
  if (retryAfter) headers.set("retry-after", retryAfter);
  return new Response(body, { status, headers });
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
  mocks.fetch.mockImplementation(async () => upstream());
  mocks.sdk.mockReturnValue(client); mocks.context.mockResolvedValue(context);
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("fresh DreamTeam login adapter", () => {
  it("uses the authoritative fixed destination and forwards neither an existing session nor caller-controlled headers", async () => {
    const response = await dreamTeamLogin(request(credentials, {
      cookie: `${cookie}.2=old-portal-chunk; unrelated=fixture`, authorization: "Bearer caller-fixture",
      "x-forwarded-for": "192.0.2.10", "user-agent": "caller-agent", "x-provider": "https://attacker.invalid",
    }));
    expect(response.status).toBe(200);
    expect(mocks.fetch).toHaveBeenCalledOnce();
    const [url, options] = mocks.fetch.mock.calls[0];
    expect(url).toBe(DREAMTEAM_LOGIN_ENDPOINT);
    expect(options).toMatchObject({ method: "POST", redirect: "error", cache: "no-store",
      headers: { "Content-Type": "application/json", "User-Agent": "TORO-Portal-Identity/1" } });
    expect(options.signal).toBeInstanceOf(AbortSignal);
    expect(Object.keys(options.headers)).toEqual(["Content-Type", "User-Agent"]);
    expect(JSON.parse(options.body)).toEqual({ identifier: credentials.identifier, password: credentials.password, nextPath: "/" });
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
    mocks.fetch.mockImplementation(async () => upstream({ cookies: [`${cookie}.0=synthetic-part0; Path=/`, `${cookie}.1=synthetic-part1; Path=/`, "foreign=ignored; Domain=attacker.invalid"] }));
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

  it("preserves an existing password exactly and delegates username normalization to DreamTeam", async () => {
    await dreamTeamLogin(request({ ...credentials, identifier: " Synthetic-USER ", password: "  existing-password  " }));
    expect(JSON.parse(mocks.fetch.mock.calls[0][1].body)).toEqual({ identifier: "Synthetic-USER", password: "  existing-password  ", nextPath: "/" });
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
  it.each([400, 401, 403])("sanitizes upstream rejection %s without issuing cookies", async status => {
    mocks.fetch.mockImplementation(async () => upstream({ status, body: JSON.stringify({ error: "private-upstream-detail" }) }));
    await failure(await dreamTeamLogin(request()), 401); expect(mocks.sdk).not.toHaveBeenCalled();
  });
  it.each([["45", "45"], ["invalid-date", "900"]])("preserves only a bounded numeric retry after %s", async (sent, expected) => {
    mocks.fetch.mockImplementation(async () => upstream({ status: 429, retryAfter: sent }));
    const response = await dreamTeamLogin(request());
    await failure(response, 429); expect(response.headers.get("retry-after")).toBe(expected); expect(mocks.sdk).not.toHaveBeenCalled();
  });
  it.each(["network", "redirect", "timeout"])("fails closed on %s without leaking diagnostics", async kind => {
    mocks.fetch.mockRejectedValue(new Error(`private-upstream-detail:${kind}`));
    await failure(await dreamTeamLogin(request()), 503); expect(mocks.sdk).not.toHaveBeenCalled();
  });
  it.each([{ status: 503 }, { body: "not-json" }, { body: "x".repeat(2049) }, { cookies: [] }, { cookies: ["sb-other-auth-token=synthetic"] }, { cookies: [`${cookie}=; Path=/`] }, { cookies: [`${cookie}=${"x".repeat(24001)}`] }, { cookies: Array.from({ length: 9 }, (_, index) => `foreign${index}=fixture`) }])("rejects unavailable/malformed/unbounded provider response %j", async options => {
    mocks.fetch.mockImplementation(async () => upstream(options));
    await failure(await dreamTeamLogin(request()), 503); expect(mocks.sdk).not.toHaveBeenCalled();
  });
  it("does not bypass required password replacement", async () => {
    mocks.fetch.mockImplementation(async () => upstream({ body: JSON.stringify({ ok: true, nextPath: "/actualizar-contrasena?required=1" }) }));
    await failure(await dreamTeamLogin(request()), 403); expect(mocks.sdk).not.toHaveBeenCalled();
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
    mocks.fetch.mockImplementation((url, options) => {
      if (url === DREAMTEAM_LOGIN_ENDPOINT) return Promise.resolve(upstream());
      transportSignal = options?.signal;
      return new Promise((_resolve, reject) => options?.signal?.addEventListener("abort", () => reject(new Error("synthetic timeout")), { once: true }));
    });
    mocks.sdk.mockImplementation((_url, _key, options) => ({ verify: () => (options.global?.fetch ?? fetch)("https://abtyrbqlqbsastmridzp.supabase.co/auth/v1/user") }));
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

describe("V18 server login retains authority", () => {
  it.each([false,true])("enforces feature gate (enabled=%s) after successful identity", async enabled=>{
    vi.stubEnv("TORO_PORTAL_V18_ENABLED", String(enabled));
    const nextPath="/portal-v18/projects";
    const response=await dreamTeamLogin(request({...credentials,nextPath}));
    expect(await response.json()).toEqual({ok:true,nextPath:enabled?nextPath:"/my-toro"});
  });
  it("does not grant candidate access or issue cookies to an unverified session",async()=>{
    vi.stubEnv("TORO_PORTAL_V18_ENABLED","true");
    mocks.context.mockResolvedValue(null);
    await failure(await dreamTeamLogin(request({...credentials,nextPath:"/portal-v18/mi-horario"})),403);
  });
});

describe("TORO direct pilot (synthetic only)",()=>{
 const pilot=(body=credentials)=>request(body,{"x-vercel-forwarded-for":"192.0.2.12"});
 beforeEach(()=>{
  vi.stubEnv("VERCEL_ENV","preview");
  vi.stubEnv("TORO_LOGIN_PROVIDER","supabase");
  vi.stubEnv("AUTH_FINGERPRINT_SECRET","synthetic-private-fingerprint-for-test");
 });
 function setup(allowed=true,invalid=false,force=false){
  const rpc=vi.fn(async (name:string)=>({data:name==="check_login_rate_limit"?{allowed}:null,error:null}));
  const sign=vi.fn(async()=>{
   mocks.sdk.mock.calls[0][2].cookies.setAll([{name:cookie,value:"synthetic-fresh-cookie"}]);
   return {data:{user:{id:context.userId,app_metadata:{force_password_change:force}}},error:invalid?{}:null};
  });
  const updateUser=vi.fn().mockResolvedValue({data:{user:{id:context.userId}},error:null});
  const signOut=vi.fn().mockResolvedValue({error:null});
  mocks.sdk.mockReturnValue({rpc,auth:{signInWithPassword:sign,updateUser,signOut}});
  return {rpc,sign,updateUser,signOut};
 }
 afterEach(()=>expect(mocks.fetch).not.toHaveBeenCalled());
 it("uses the internal alias without forwarding a session",async()=>{
  const {sign}=setup(); const res=await dreamTeamLogin(pilot());
  expect(res.status).toBe(200);expect(sign).toHaveBeenCalledWith({email:"synthetic-user@dreamteam.internal",password:credentials.password});
  expect(res.headers.get("set-cookie")).toContain("synthetic-fresh-cookie");
 });
 it("accepts canonical email",async()=>{const {sign}=setup();expect((await dreamTeamLogin(pilot({...credentials,identifier:"User@example.org"}))).status).toBe(200);expect(sign).toHaveBeenCalledWith(expect.objectContaining({email:"user@example.org"}))});
 it("enforces throttling before auth",async()=>{const {sign}=setup(false);await failure(await dreamTeamLogin(pilot()),429);expect(sign).not.toHaveBeenCalled()});
 it("rejects invalid attempts",async()=>{setup(true,true);await failure(await dreamTeamLogin(pilot()),401)});
 it("blocks mandatory changes",async()=>{setup(true,false,true);await failure(await dreamTeamLogin(pilot()),403)});
 it("rejects missing fingerprint secret",async()=>{vi.stubEnv("AUTH_FINGERPRINT_SECRET",undefined);setup();await failure(await dreamTeamLogin(pilot()),503)});
 it("refuses production",async()=>{vi.stubEnv("VERCEL_ENV","production");setup();await failure(await dreamTeamLogin(pilot()),503)});
 it("rejects unknown ingress",async()=>{setup();await failure(await dreamTeamLogin(request()),503)});
 it("rejects missing roles",async()=>{setup();mocks.context.mockResolvedValue(null);await failure(await dreamTeamLogin(pilot()),403)});
 it("rejects identity mismatch",async()=>{setup();mocks.context.mockResolvedValue({...context,userId:"different"});await failure(await dreamTeamLogin(pilot()),403)});

 const newPassword="Synthetic-replacement-784!";
 function change(body:unknown={...credentials,newPassword},headers:Record<string,string>={}){
  return changePortalPassword(new Request(origin+"/api/auth/password",{method:"POST",body:JSON.stringify(body),
   headers:{origin,"content-type":"application/json","sec-fetch-site":"same-origin","x-toro-action":"change-password","x-vercel-forwarded-for":"192.0.2.12",...headers}}));
 }
 it("reauthenticates and changes only the verified identity without issuing a session",async()=>{
  const {updateUser,signOut}=setup();
  const result=await change();
  expect(result.status).toBe(200);
  expect(await result.json()).toEqual({changed:true});
  expect(result.headers.get("set-cookie")).toBeNull();
  expect(updateUser).toHaveBeenCalledWith({current_password:credentials.password,password:newPassword});
  expect(signOut).toHaveBeenCalledWith({scope:"local"});
 });
 it.each(["legacy","production","cross","action","query","extra","short","same"])("rejects %s before login",async kind=>{
  const {sign}=setup();
  if(kind==="legacy")vi.stubEnv("TORO_LOGIN_PROVIDER","dreamteam");
  if(kind==="production")vi.stubEnv("VERCEL_ENV","production");
  const body={...credentials,newPassword:kind==="short"?"123":kind==="same"?credentials.password:newPassword,
    ...(kind==="extra"?{userId:context.userId}:{})};
  const result=await change(body,kind==="cross"?{origin:"https://other.invalid"}:kind==="action"?{"x-toro-action":"other"}:kind==="query"?{"Next-Action":"x"}:{});
  expect(result.status).toBeGreaterThanOrEqual(400);
  expect(sign).not.toHaveBeenCalled();
 });
 it.each(["rate","invalid","mandatory","mismatch","provider"])("fails closed on %s",async kind=>{
  const {updateUser}=setup(kind!=="rate",kind==="invalid",kind==="mandatory");
  if(kind==="mismatch")mocks.context.mockResolvedValue({...context,userId:"other"});
  if(kind==="provider")updateUser.mockResolvedValue({error:{message:newPassword}});
  const result=await change();
  expect(result.status).toBeGreaterThanOrEqual(400);
  expect(result.headers.get("set-cookie")).toBeNull();
  expect(await result.text()).not.toContain(newPassword);
  expect(updateUser).toHaveBeenCalledTimes(kind==="provider"?1:0);
 });
 it("never treats login as a password change",async()=>{
  const {sign}=setup();await failure(await dreamTeamLogin(request({...credentials,newPassword})),400);
  expect(sign).not.toHaveBeenCalled();
 });
});
