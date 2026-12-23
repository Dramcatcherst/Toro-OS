import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { OwnSchedulePanel, OwnScheduleQuery } from "./own-schedule-panel";
import type { OwnScheduleView } from "./own-schedule";

const ready: Extract<OwnScheduleView, { state: "ready" }> = {
  state: "ready", period: { from: "2026-12-10", to: "2026-12-16", timeZone: "America/Costa_Rica" },
  shifts: [{ id: "PRIVATE-SHIFT-ID", date: "2026-12-10", startsAt: "08:00:00", endsAt: "16:00:00",
    breakMinutes: 30, status: "confirmed", publishedAt: "2026-12-01T12:00:00Z",
    confirmedAt: null, updatedAt: "2026-12-02T12:00:00Z" }],
  readAt: "2026-12-10T21:00:00Z", source: "public.shift_assignments",
  latestVisibleUpdateAt: "2026-12-02T12:00:00Z", sourceFreshness: "unverified",
  coverage: { read: "complete", returnedRows: 1, visibleRows: 1, schedulingCompleteness: "unknown" },
};
const render = (view: OwnScheduleView) => renderToStaticMarkup(<OwnSchedulePanel view={view} />);

it("shows one schedule with explicit times, status, period and unverified freshness", () => {
  const html = render(ready);
  expect(html).toContain("Mi horario"); expect(html).toContain("08:00");
  expect(html).toContain("16:00"); expect(html).toContain("30 min"); expect(html).toContain("Confirmado");
  expect(html).toContain("1 turno visible"); expect(html).toContain("no están verificadas");
  expect(html).toContain("Fuente y fecha de consulta"); expect(html).toContain("America/Costa_Rica");
  expect(html).not.toContain("PRIVATE-SHIFT-ID"); expect(html).not.toContain("public.shift_assignments");
});
it("does not turn an empty period into confirmed free time", () => {
  const html = render({ ...ready, shifts: [], latestVisibleUpdateAt: null,
    coverage: { ...ready.coverage, visibleRows: 0, returnedRows: 0 } });
  expect(html).toContain("Esto no confirma días libres");
  expect(html).toContain("0 turnos visibles");
  expect(html).not.toContain("08:00");
});
it("keeps unknown values different from zero and retains precise nonzero seconds", () => {
  const html = render({ ...ready, shifts: [{ ...ready.shifts[0], startsAt: null, endsAt: "16:00:30", breakMinutes: null, status: "published" }] });
  expect(html.match(/Por confirmar/g)?.length).toBe(2);
  expect(html).toContain("16:00:30"); expect(html).toContain("Publicado");
  expect(render({ ...ready, shifts: [{ ...ready.shifts[0], breakMinutes: 0 }] })).toContain("0 min");
});
it("reports a partial read without promising completeness", () => {
  const html = render({ ...ready, coverage: { ...ready.coverage, read: "truncated", returnedRows: 61, visibleRows: 60 } });
  expect(html).toContain("primeros 60 turnos"); expect(html).toContain("Pueden existir más");
});
it.each(["disabled", "denied", "invalid_period", "unavailable"] as const)("shows a recoverable %s state without schedule details", state => {
  const html = render({ state });
  expect(html).toContain('role="status"'); expect(html).toContain("medio vigente del hotel");
  expect(html).not.toContain("08:00"); expect(html).not.toContain("Fuente y fecha de consulta");
  expect(html).not.toContain("PRIVATE-SHIFT-ID");
});

it("renders the private query without preloaded shift details or employee identifiers", () => {
  const html = renderToStaticMarkup(<OwnScheduleQuery />);
  expect(html).toContain("Consultar mi horario");
  expect(html).toContain("Desde");
  expect(html).toContain("Hasta");
  expect(html.match(/type="date"/g)).toHaveLength(2);
  expect(html).toContain("disabled");
  expect(html).not.toContain("PRIVATE-SHIFT-ID");
  expect(html).not.toContain("employeeId");
  expect(html).not.toContain("08:00");
});
