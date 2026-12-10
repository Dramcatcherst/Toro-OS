import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ToroResolvedContext } from "@/features/context/types";

const mocks = vi.hoisted(() => ({ resolve: vi.fn(), save: vi.fn(), demo: vi.fn() }));
vi.mock("@/features/context/resolver", () => ({ resolveToroContext: mocks.resolve }));
vi.mock("@/features/portal/resolver-server", () => ({ savePortalFeedback: mocks.save }));
vi.mock("@/lib/server/public-demo", () => ({ isPublicDemo: mocks.demo }));

import { POST } from "./route";

const base = "https://toro.example";
const orgId = "a050bc0e-c012-40fb-b541-20b7adb78052";
const id = "b1fc2761-178e-4dd8-923b-6d09a10b90f1";
const input = { orgId, id, intent: "submit", kind: "idea", message: "  Una guía de turno.  " };

function context(role: "EMPLEADO" | "ADMIN" | "AUDITOR"): ToroResolvedContext {
  return { mode: "organization", userId: id, orgId, canUseOrganizationData: true, canUsePersonalVault: false,
    requiresContextChoice: false, allowedDataScopes: ["work_org"], allowedTools: [], availableOrgIds: [orgId],
    displayName: "Prueba", email: null,
    membership: { orgId, membershipId: null, membershipType: "employee", status: "active", roles: [role],
      employeeId: null, source: "legacy_user_roles" } };
}

function request(data: unknown, headers: Record<string, string> = {}) {
  return new Request(`${base}/api/portal/resolver`, { method: "POST", body: JSON.stringify(data),
    headers: { origin: base, "content-type": "application/json", ...headers } });
}

beforeEach(() => {
  vi.resetAllMocks();
  mocks.demo.mockReturnValue(false);
  mocks.resolve.mockResolvedValue(context("EMPLEADO"));
  mocks.save.mockResolvedValue({ status: 200, entry: { id } });
});

describe("Portal Resolver mutations", () => {
  it("returns a private receipt after the scoped writer verifies a submission", async () => {
    const response = await POST(request(input));
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(mocks.save).toHaveBeenCalledWith({ ...input, message: "Una guía de turno." });
    expect(await response.json()).toEqual({ id });
  });

  it("rejects cross-origin, Server Action and oversized requests before reading identity", async () => {
    expect((await POST(request(input, { origin: "https://elsewhere.example" }))).status).toBe(403);
    expect((await POST(request(input, { "next-action": "irrelevant" }))).status).toBe(403);
    expect((await POST(request({ ...input, message: "x".repeat(5000) }))).status).toBe(400);
    expect(mocks.resolve).not.toHaveBeenCalled();
    expect(mocks.save).not.toHaveBeenCalled();
  });

  it("rejects missing sessions, a stale organization and a consult-only role", async () => {
    mocks.resolve.mockResolvedValueOnce(null);
    expect((await POST(request(input))).status).toBe(401);
    expect((await POST(request({ ...input, orgId: id }))).status).toBe(403);
    mocks.resolve.mockResolvedValueOnce(context("AUDITOR"));
    expect((await POST(request(input))).status).toBe(403);
    expect(mocks.save).not.toHaveBeenCalled();
  });

  it("only sends a review for a management role and reports concurrent conflicts", async () => {
    const review = { orgId, id, intent: "resolve", message: "Confirmado con el equipo." };
    expect((await POST(request(review))).status).toBe(403);
    mocks.resolve.mockResolvedValue(context("ADMIN"));
    mocks.save.mockResolvedValue({ status: 409 });
    expect((await POST(request(review))).status).toBe(409);
    expect(mocks.save).toHaveBeenCalledOnce();
  });
});
