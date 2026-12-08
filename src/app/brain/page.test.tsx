import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { visualBrainDemo } from "@/lib/brain-fixtures";
import { canonicalScopeRefForOrgId } from "@/features/brain/canonical-read";
import { authorizedContext } from "@/features/tools/fixtures.test-utils";

const mocks = vi.hoisted(() => ({ projection: vi.fn(), context: vi.fn() }));
vi.mock("@/lib/server/brain-projection", () => ({ loadBrainProjectionView: mocks.projection, loadBrainProjectionViewForContext: mocks.projection }));
vi.mock("@/features/context/resolver", () => ({ resolveToroContext: mocks.context }));
vi.mock("@/lib/supabase/server", () => ({ createServerSupabaseClient: async () => ({}) }));
import BrainPage from "./page";

const syntheticLabel = "MUESTRA-PRUEBA-NO-OPERATIVA";
function demoProjection() {
  const projection = structuredClone(visualBrainDemo);
  projection.nodes = [{ ...projection.nodes[0], label: syntheticLabel }];
  return { projection, layout: {}, runtime: { realData: false, mode: "synthetic_only", stage: "B", externalWrite: false } };
}

beforeEach(() => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "portal");
  mocks.projection.mockResolvedValue(demoProjection());
  mocks.context.mockResolvedValue(null);
});
afterEach(() => { vi.unstubAllEnvs(); vi.resetAllMocks(); });

it.each(["anonymous", "revoked", "choice", "transport_failure"])("does not expose private navigation for %s", async reason => {
  const context = authorizedContext();
  if (reason === "revoked") context.membership!.status = "suspended";
  if (reason === "choice") context.requiresContextChoice = true;
  if (reason === "transport_failure") mocks.context.mockRejectedValue(new Error("private sentinel"));
  else mocks.context.mockResolvedValue(reason === "anonymous" ? null : context);
  const html = renderToStaticMarkup(await BrainPage());
  expect(html).not.toContain('aria-label="Portal TORO"');
  expect(mocks.projection).not.toHaveBeenCalled();
  expect(html).not.toContain("private sentinel");
  expect(html).not.toContain(syntheticLabel);
});

it("offers Mi TORO and a missing-data state when a private read falls back to synthetic data", async () => {
  mocks.context.mockResolvedValue(authorizedContext());
  const html = renderToStaticMarkup(await BrainPage());
  expect(html).toContain('aria-label="Portal TORO"');
  expect(html).toContain('href="/my-toro"');
  expect(html).toContain("No se pudieron verificar las cifras");
  expect(html).not.toContain(syntheticLabel);
  expect(html).not.toContain("Demostración");
});

it("offers login without rendering synthetic nodes after session expiry", async () => {
  const html = renderToStaticMarkup(await BrainPage());
  expect(html).not.toContain(syntheticLabel);
  expect(html).toContain('href="/login?next=/brain"');
  expect(html).not.toContain('aria-label="Portal TORO"');
});

it("offers explicit context selection and local logout instead of stranding a multi-org account", async () => {
  mocks.context.mockResolvedValue({ ...authorizedContext(), orgId: null, membership: null, requiresContextChoice: true });
  const html = renderToStaticMarkup(await BrainPage());
  expect(html).toContain('href="/my-toro"');
  expect(html).toContain('action="/api/auth/logout"');
  expect(html).not.toContain(syntheticLabel);
});

it("shows a safe recovery state when Brain context verification throws", async () => {
  mocks.context.mockRejectedValue(new Error("PRIVATE_AUTH_DIAGNOSTIC"));
  const html = renderToStaticMarkup(await BrainPage());
  expect(html).toContain("No pudimos verificar tu acceso ahora");
  expect(html).toContain('href="/brain"');
  expect(html).not.toContain("PRIVATE_AUTH_DIAGNOSTIC");
});

it("does not render an already-read private projection after losing its organization context", async () => {
  mocks.context.mockResolvedValueOnce(authorizedContext()).mockResolvedValueOnce(null);
  mocks.projection.mockResolvedValue({ runtime: { realData: true } });
  const html = renderToStaticMarkup(await BrainPage());
  expect(html).toContain("No pudimos verificar tu acceso ahora");
  expect(html).not.toContain(syntheticLabel);
});

it("leaves the public synthetic demo free of private identity resolution", async () => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", undefined);
  const html = renderToStaticMarkup(await BrainPage());
  expect(mocks.context).not.toHaveBeenCalled();
  expect(html).toContain(syntheticLabel);
  expect(html).not.toContain('aria-label="Portal TORO"');
  expect(html).not.toContain("/api/auth/logout");
  expect(html).not.toContain("/login");
});

it.each([true, false])("renders a real-data projection only for the reverified organization (match %s)", async match => {
  const context = authorizedContext();
  const input = demoProjection();
  input.projection.synthetic = false;
  input.projection.context.scopeRef = canonicalScopeRefForOrgId(match ? context.orgId! : "other-test-organization");
  input.projection.nodes[0].label = "REGISTRO-AUTORIZADO-DE-PRUEBA";
  mocks.projection.mockResolvedValue({ ...input, runtime: { realData: true, mode: "canonical_read_only", stage: "C", externalWrite: false } });
  mocks.context.mockResolvedValue(context);
  const html = renderToStaticMarkup(await BrainPage());
  if (match) expect(html).toContain("REGISTRO-AUTORIZADO-DE-PRUEBA");
  else {
    expect(html).not.toContain("REGISTRO-AUTORIZADO-DE-PRUEBA");
    expect(html).toContain("No pudimos verificar tu acceso ahora");
  }
});
