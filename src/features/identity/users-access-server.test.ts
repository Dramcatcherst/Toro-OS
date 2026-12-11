import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ToroResolvedContext } from "@/features/context/types";
import type { UsersAccessData } from "./users-access";

const mocks = vi.hoisted(() => ({ resolve: vi.fn(), create: vi.fn() }));
vi.mock("@/features/context/resolver", () => ({ resolveToroContextWithSupabase: mocks.resolve }));
vi.mock("@/lib/supabase/server", () => ({ createServerSupabaseClient: mocks.create }));
import { canReadUsersAccess, canRequestUsersAccess } from "./users-access";
import { loadUsersAccess, readUsersAccessWithClient } from "./users-access-server";

const org = "00000000-0000-4000-8000-000000000001";
const actor = "00000000-0000-4000-8000-000000000002";
const member = "00000000-0000-4000-8000-000000000003";
const foreign = "00000000-0000-4000-8000-000000000099";
const now = "2026-12-11T20:00:00Z";
function context(): ToroResolvedContext {
  return { userId: actor, orgId: org, email: null, displayName: "Synthetic admin", mode: "organization",
    requiresContextChoice: false, canUseOrganizationData: true, canUsePersonalVault: false,
    allowedDataScopes: ["work_org"], allowedTools: [], availableOrgIds: [org],
    membership: { orgId: org, membershipId: member, membershipType: "owner", roles: ["ADMIN"],
      status: "active", employeeId: null, source: "organization_memberships" } };
}
function envelope(): UsersAccessData {
  return { schema_version: 1, org_id: org, actor_id: actor, actor_membership_id: member,
    retrieved_at: now, limit: 100, has_more: false, verification: "membership_and_roles_only",
    entries: [{ user_id: actor, display_name: "Cuenta sintética", employee_link: "linked",
      membership_status: "active", membership_current: true, role_codes: ["ADMIN"] }] };
}
const client = (data: unknown = envelope(), error: unknown = null) => ({ rpc: vi.fn().mockResolvedValue({ data, error }) });
const asClient = (value: ReturnType<typeof client>) => value as unknown as SupabaseClient;
beforeEach(() => {
  vi.resetAllMocks(); vi.useFakeTimers(); vi.setSystemTime(new Date(now));
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "internal"); vi.stubEnv("TORO_BRAIN_CANONICAL_READ_ENABLED", "true");
  mocks.resolve.mockResolvedValue(context());
});
afterEach(() => { vi.unstubAllEnvs(); vi.useRealTimers(); });

describe("organization users and permissions reader", () => {
  it("allows only canonical admin reads and keeps legacy navigation distinct", () => {
    expect(canReadUsersAccess(context())).toBe(true);
    const legacy = context(); legacy.membership!.source = "legacy_user_roles"; legacy.membership!.membershipId = null;
    expect(canRequestUsersAccess(legacy)).toBe(true); expect(canReadUsersAccess(legacy)).toBe(false);
  });
  it("uses the caller's narrow RPC and revalidates the same identity after reading", async () => {
    const c = client();
    const result = await readUsersAccessWithClient(context(), asClient(c));
    expect(result).toEqual({ state: "ready", data: envelope() });
    expect(c.rpc).toHaveBeenCalledExactlyOnceWith("toro_identity_access_read_v1", { p_org_id: org });
    expect(mocks.resolve).toHaveBeenCalledExactlyOnceWith(asClient(c), { mode: "organization", orgId: org }, undefined, undefined,
      { requireCanonicalMembership: true, knowledgeMembershipScope: { orgId: org, actorId: actor } });
  });
  it.each(["public", "missing flag"])("contains %s without querying", async kind => {
    vi.stubEnv(kind === "public" ? "TORO_DEPLOYMENT_MODE" : "TORO_BRAIN_CANONICAL_READ_ENABLED", kind === "public" ? "public" : "");
    const c = client(); expect((await readUsersAccessWithClient(context(), asClient(c))).state).toBe("unavailable");
    expect(c.rpc).not.toHaveBeenCalled();
  });
  it.each(["personal", "legacy", "suspended", "choice", "employee", "manager", "auditor", "rrhh", "wrong membership", "no work scope"])("denies %s before reading", async kind => {
    const ctx = context();
    if (kind === "personal") ctx.mode = "personal";
    if (kind === "legacy") ctx.membership!.source = "legacy_user_roles";
    if (kind === "suspended") ctx.membership!.status = "suspended";
    if (kind === "choice") ctx.requiresContextChoice = true;
    if (kind === "employee") ctx.membership!.roles = ["EMPLEADO"];
    if (kind === "manager") ctx.membership!.roles = ["GERENCIA"];
    if (kind === "auditor") ctx.membership!.roles = ["AUDITOR"];
    if (kind === "rrhh") ctx.membership!.roles = ["RRHH"];
    if (kind === "wrong membership") ctx.membership!.orgId = foreign;
    if (kind === "no work scope") ctx.allowedDataScopes = [];
    const c = client(); expect(await readUsersAccessWithClient(ctx, asClient(c))).toEqual({ state: "denied" });
    expect(c.rpc).not.toHaveBeenCalled();
  });
  it.each(["actor", "org", "membership"])("rejects a response for a different %s", async kind => {
    const data = envelope();
    if (kind === "actor") data.actor_id = foreign;
    if (kind === "org") data.org_id = foreign;
    if (kind === "membership") data.actor_membership_id = foreign;
    expect(await readUsersAccessWithClient(context(), asClient(client(data)))).toEqual({ state: "denied" });
  });
  it.each(["extra private field", "extra contact", "overflow", "duplicate", "unknown role", "long name", "stale", "future", "invalid current status"])("discards an unverified %s response", async kind => {
    const data = envelope();
    if (kind === "extra private field") Object.assign(data, { auth_users: [{ email: "never-export@example.test" }] });
    if (kind === "extra contact") Object.assign(data.entries[0], { phone: "never-export" });
    if (kind === "overflow") data.entries = Array.from({ length: 101 }, () => ({ ...data.entries[0] }));
    if (kind === "duplicate") data.entries.push({ ...data.entries[0] });
    if (kind === "unknown role") Object.assign(data.entries[0], { role_codes: ["SUPERADMIN"] });
    if (kind === "long name") data.entries[0].display_name = "x".repeat(121);
    if (kind === "stale") data.retrieved_at = "2026-12-10T20:00:00Z";
    if (kind === "future") data.retrieved_at = "2026-12-12T20:00:00Z";
    if (kind === "invalid current status") data.entries[0].membership_status = "suspended";
    expect(await readUsersAccessWithClient(context(), asClient(client(data)))).toEqual({ state: "unavailable", reason: "response_unverified" });
  });
  it.each(["revoked", "actor", "org", "membership", "roles"])("discards rows if %s changes during the read", async kind => {
    const current = context();
    if (kind === "revoked") current.membership!.status = "suspended";
    if (kind === "actor") current.userId = foreign;
    if (kind === "org") current.orgId = foreign;
    if (kind === "membership") current.membership!.membershipId = foreign;
    if (kind === "roles") current.membership!.roles = ["ADMIN", "AUDITOR"];
    mocks.resolve.mockResolvedValue(current);
    expect(await readUsersAccessWithClient(context(), asClient(client()))).toEqual({ state: "denied" });
  });
  it("keeps missing transport and denied scope distinct without leaking provider messages", async () => {
    expect(await readUsersAccessWithClient(context(), asClient(client(null, { code: "PGRST202", message: "private detail" })))).toEqual({ state: "unavailable", reason: "connection_pending" });
    expect(await readUsersAccessWithClient(context(), asClient(client(null, { code: "42501", message: "private detail" })))).toEqual({ state: "denied" });
    expect(await readUsersAccessWithClient(context(), asClient(client(null, { code: "XX000", message: "private detail" })))).toEqual({ state: "unavailable" });
  });
  it("rejects an empty unfiltered directory because the verified administrator must belong to its population", async () => {
    const data = envelope(); data.entries = [];
    expect(await readUsersAccessWithClient(context(), asClient(client(data)))).toEqual({ state: "unavailable", reason: "response_unverified" });
  });
  it("obtains canonical membership before any directory call using the cookie-bound client", async () => {
    const c = client(); mocks.create.mockResolvedValue(asClient(c));
    const legacy = context(); legacy.membership!.source = "legacy_user_roles"; legacy.membership!.membershipId = null;
    expect((await loadUsersAccess(legacy)).state).toBe("ready");
    expect(mocks.create).toHaveBeenCalledOnce(); expect(mocks.resolve).toHaveBeenCalledTimes(2);
  });
  it("does not construct a client for a non-administrator and fails closed when canonical resolution fails", async () => {
    const ctx = context(); ctx.membership!.roles = ["GERENCIA"];
    expect(await loadUsersAccess(ctx)).toEqual({ state: "denied" }); expect(mocks.create).not.toHaveBeenCalled();
    const c = client(); mocks.create.mockResolvedValue(asClient(c)); mocks.resolve.mockRejectedValue(new Error("private detail"));
    expect(await loadUsersAccess(context())).toEqual({ state: "unavailable" }); expect(c.rpc).not.toHaveBeenCalled();
  });
  it.each(["actor", "organization"])("rejects a changed %s at the initial canonical resolution", async kind => {
    const c = client(); mocks.create.mockResolvedValue(asClient(c));
    const current = context();
    if (kind === "actor") current.userId = foreign;
    else { current.orgId = foreign; current.membership!.orgId = foreign; current.availableOrgIds = [foreign]; }
    mocks.resolve.mockResolvedValue(current);
    expect(await loadUsersAccess(context())).toEqual({ state: "denied" });
    expect(c.rpc).not.toHaveBeenCalled();
  });
});
