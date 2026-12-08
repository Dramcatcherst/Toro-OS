import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { authorizedContext } from "@/features/tools/fixtures.test-utils";
import { OwnerReportPanel } from "./owner-report-panel";
const mocks = vi.hoisted(() => ({ getUser: vi.fn(), rpc: vi.fn(), resolve: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createServerSupabaseClient: async () => ({ auth: { getUser: mocks.getUser }, rpc: mocks.rpc }) }));
vi.mock("@/features/context/resolver", () => ({ resolveToroContextWithSupabase: mocks.resolve }));
import { readOwnerReport } from "./owner-report-server";

const context = authorizedContext();
context.membership!.roles = ["ADMIN"];
const page = "page_" + "a".repeat(32);
const binding = { actor_id: context.userId, org_id: context.orgId, page_id: page };
const user = (metadata: object) => ({ data: { user: { id: context.userId, app_metadata: metadata } }, error: null });
const founder = user({ toro_role: "FOUNDER", toro_owner_report: binding });
const receipt = { state: "WRITTEN_READBACK_VERIFIED", recipientAck: "unmeasured", caseState: "awaiting_consumer_confirmation",
  recordedAt: "2026-01-01T18:05:16.474649Z", scheduledFor: "2026-01-01T18:00:00Z" };
const envelope = { actorId: context.userId, orgId: context.orgId, pageId: page, generatedAt: "2026-01-01T18:06:00Z", receipt };
const linkOnly = { reportHref: "https://chatgpt.com/space/" + page, receipt: null };
beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "portal");
  vi.stubEnv("TORO_BRAIN_CANONICAL_READ_ENABLED", "true");
  vi.stubEnv("TORO_PORTAL_OWNER_REPORT", "");
  mocks.getUser.mockResolvedValue(founder);
  mocks.resolve.mockResolvedValue(context);
  mocks.rpc.mockResolvedValue({ data: envelope, error: null });
});
afterEach(() => vi.unstubAllEnvs());

it("reads only the existing report, revalidates scope and renders local times, source, next action and unmeasured human read", async () => {
  const result = await readOwnerReport(context);
  expect(result).toEqual({ ...linkOnly, receipt });
  expect(mocks.rpc).toHaveBeenCalledWith("toro_portal_owner_report_read_v1", { p_org_id: context.orgId });
  const html = renderToStaticMarkup(<OwnerReportPanel report={result} />);
  for (const text of ["12:05", "Costa Rica", "Supabase", "Sin medir", "Siguiente paso", linkOnly.reportHref]) expect(html).toContain(text);
});
it.each(["demo", "off", "manager", "no bound actor", "wrong tenant", "wrong role", "conflicting link"])("hides the private report before RPC on %s", async state => {
  const actor = structuredClone(context);
  if (state === "demo") vi.stubEnv("TORO_DEPLOYMENT_MODE", "public");
  if (state === "off") vi.stubEnv("TORO_BRAIN_CANONICAL_READ_ENABLED", "false");
  if (state === "manager") actor.membership!.roles = ["GERENCIA"];
  if (state === "no bound actor") mocks.getUser.mockResolvedValue(user({ toro_role: "FOUNDER" }));
  if (state === "wrong tenant") mocks.getUser.mockResolvedValue(user({ toro_role: "FOUNDER", toro_owner_report: { ...binding, org_id: "elsewhere" } }));
  if (state === "wrong role") mocks.getUser.mockResolvedValue(user({ toro_role: "ADMIN", toro_owner_report: binding }));
  if (state === "conflicting link") vi.stubEnv("TORO_PORTAL_OWNER_REPORT", JSON.stringify({ actorId: context.userId, pageId: "page_" + "b".repeat(32) }));
  expect(await readOwnerReport(actor)).toBeNull();
  expect(mocks.rpc).not.toHaveBeenCalled();
});
it("preserves the pre-existing owner link and its limited meaning before a verified new binding", async () => {
  mocks.getUser.mockResolvedValue(user({ toro_role: "FOUNDER" }));
  vi.stubEnv("TORO_PORTAL_OWNER_REPORT", JSON.stringify({ actorId: context.userId, pageId: page }));
  expect(await readOwnerReport(context)).toEqual(linkOnly);
  expect(mocks.rpc).not.toHaveBeenCalled();
});
it.each(["wrong page", "wrong actor", "wrong tenant", "revoked scope", "binding changed"])("discards the full result on %s", async state => {
  if (state === "revoked scope") mocks.resolve.mockResolvedValue(null);
  if (state === "binding changed") mocks.getUser.mockResolvedValueOnce(founder).mockResolvedValue(user({ toro_role: "FOUNDER" }));
  if (state === "wrong page") mocks.rpc.mockResolvedValue({ data: { ...envelope, pageId: "page_" + "b".repeat(32) } });
  if (state === "wrong actor") mocks.rpc.mockResolvedValue({ data: { ...envelope, actorId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" } });
  if (state === "wrong tenant") mocks.rpc.mockResolvedValue({ data: { ...envelope, orgId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb" } });
  expect(await readOwnerReport(context)).toBeNull();
});
it.each(["no row", "missing RPC", "malformed receipt", "future cut", "early read"])("keeps only the known destination when %s", async state => {
  if (state === "no row") mocks.rpc.mockResolvedValue({ data: null, error: null });
  if (state === "missing RPC") mocks.rpc.mockRejectedValue(new Error("unavailable"));
  if (state === "malformed receipt") mocks.rpc.mockResolvedValue({ data: { ...envelope, receipt: { state: "sent" } } });
  if (state === "future cut") mocks.rpc.mockResolvedValue({ data: { ...envelope, generatedAt: "2025-01-01T18:06:00Z" } });
  if (state === "early read") mocks.rpc.mockResolvedValue({ data: { ...envelope, receipt: { ...receipt, scheduledFor: "2026-01-02T18:06:00Z" } } });
  const result = await readOwnerReport(context);
  expect(result).toEqual(linkOnly);
  expect(renderToStaticMarkup(<OwnerReportPanel report={result} />)).toContain("pendiente de verificación");
});
