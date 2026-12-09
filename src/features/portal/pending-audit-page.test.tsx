import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const mocks = vi.hoisted(() => ({ context: vi.fn(), owner: vi.fn(), read: vi.fn(), redirect: vi.fn() }));
vi.mock("@/features/context/resolver", () => ({ resolveToroContext: mocks.context }));
vi.mock("@/features/portal/pending-audit-server", () => ({
  pendingOwnerClient: mocks.owner,
  loadPendingAudit: mocks.read,
}));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));

import PendingPage from "@/app/portal/pendientes/page";

const questions = [1, 2].map(number => ({
  number, area: "Mantenimiento", question: `Pregunta ${number}`, options: { A: "Opción A" },
  proof: "Evidencia del control", tasks: [], answer: null,
}));

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "portal");
  mocks.context.mockResolvedValue({ requiresContextChoice: false });
  mocks.owner.mockResolvedValue({ orgId: "organization" });
  mocks.read.mockResolvedValue({ state: "ready", data: { questions, tasks: [], closures: 14, goal: 40, acceptingAnswers: true } });
});
afterEach(() => vi.unstubAllEnvs());

it("opens the requested question and puts its status beside its options", async () => {
  const html = renderToStaticMarkup(await PendingPage({
    searchParams: Promise.resolve({ pregunta: "2", resultado: "stale" }),
  }));
  const second = html.slice(html.indexOf('id="pregunta-2"'));
  expect(html).toMatch(/id="pregunta-1"[^>]*><details>/);
  expect(second).toMatch(/<details open=""/);
  expect(second).toContain("El registro cambió");
  expect(html.slice(0, html.indexOf('id="pregunta-2"'))).not.toContain("El registro cambió");
});

it("points an authenticated user at organization selection without private reads", async () => {
  mocks.context.mockResolvedValue({ requiresContextChoice: true });
  mocks.owner.mockResolvedValue(null);
  const html = renderToStaticMarkup(await PendingPage({}));
  expect(html).toContain("Elegir organización");
  expect(mocks.read).not.toHaveBeenCalled();
  expect(html).not.toContain("Guardar respuesta");
});

it("offers retry for an identity transport error and preserves the requested question", async () => {
  mocks.context.mockRejectedValue(new Error("private diagnostic"));
  const html = renderToStaticMarkup(await PendingPage({
    searchParams: Promise.resolve({ pregunta: "2" }),
  }));
  expect(html).toContain('href="/portal/pendientes?pregunta=2#pregunta-2"');
  expect(html).toContain("Volver a intentar");
  expect(html).not.toContain("private diagnostic");
  expect(mocks.redirect).not.toHaveBeenCalled();
});

it("offers the existing organization switch when the authorized context has no audit", async () => {
  mocks.context.mockResolvedValue({ requiresContextChoice: false, availableOrgIds: ["one", "two"] });
  mocks.read.mockResolvedValue({ state: "scope_unavailable" });
  const html = renderToStaticMarkup(await PendingPage({}));
  expect(html).toContain('action="/api/brain/context/selection"');
  expect(html).toContain("Dreamcatcher Hotel &amp; Villas");
  expect(html).toContain("Cambiar de organización");
  expect(html).not.toContain("Guardar respuesta");
});
