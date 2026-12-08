import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { authorizedContext } from "@/features/tools/fixtures.test-utils";

const mocks = vi.hoisted(() => ({ client: vi.fn(), getUser: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createServerSupabaseClient: mocks.client }));
import { readOwnerReportHref } from "./owner-report-server";

const context = () => {
  const actor = authorizedContext();
  actor.membership!.roles = ["ADMIN"];
  return actor;
};
const pageId = "page_" + "a".repeat(32);
const binding = { actorId: context().userId, pageId };
beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("TORO_PORTAL_OWNER_REPORT", JSON.stringify(binding));
  mocks.client.mockResolvedValue({ auth: { getUser: mocks.getUser } });
  mocks.getUser.mockResolvedValue({ data: { user: { id: binding.actorId, app_metadata: { toro_role: "FOUNDER" } } }, error: null });
});
afterEach(() => vi.unstubAllEnvs());

it("only returns the private Page URL for the exact server-verified bound founder and hotel admin", async () => {
  expect(await readOwnerReportHref(context())).toBe("https://chatgpt.com/space/" + pageId);
  expect(mocks.getUser).toHaveBeenCalledOnce();
});

it.each(["unconfigured", "bad json", "unsafe Page ID", "other actor", "manager", "other hotel", "no membership", "no work scope"])("omits the report before allocating a client when %s", async state => {
  const actor = context();
  if (state === "unconfigured") vi.stubEnv("TORO_PORTAL_OWNER_REPORT", "");
  if (state === "bad json") vi.stubEnv("TORO_PORTAL_OWNER_REPORT", "{");
  if (state === "unsafe Page ID") vi.stubEnv("TORO_PORTAL_OWNER_REPORT", JSON.stringify({ ...binding, pageId: pageId + "?share=bad" }));
  if (state === "other actor") actor.userId = "00000000-0000-4000-8000-000000000002";
  if (state === "manager") actor.membership!.roles = ["GERENCIA"];
  if (state === "other hotel") actor.orgId = "other";
  if (state === "no membership") actor.membership!.status = "offboarded";
  if (state === "no work scope") actor.allowedDataScopes = [];
  expect(await readOwnerReportHref(actor)).toBeNull();
  expect(mocks.client).not.toHaveBeenCalled();
});

it.each(["changed actor", "user metadata", "failed read"])("keeps the destination private on %s", async state => {
  if (state === "failed read") mocks.getUser.mockRejectedValue(new Error("unavailable"));
  else mocks.getUser.mockResolvedValue({ data: { user: {
    id: state === "changed actor" ? "another" : binding.actorId,
    app_metadata: { toro_role: state === "changed actor" ? "FOUNDER" : "OTHER" },
    user_metadata: { toro_role: "FOUNDER" },
  } }, error: null });
  expect(await readOwnerReportHref(context())).toBeNull();
});
