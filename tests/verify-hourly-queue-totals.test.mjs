import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { verifyHourlyQueueTotals } from "../scripts/verify-hourly-queue-totals.mjs";

const org = "00000000-0000-4000-a000-000000000001";
const property = "00000000-0000-4000-a000-000000000002";
const otherOrg = "00000000-0000-4000-a000-000000000003";
const scopes = [{ org_id: org, property_id: null }, { org_id: org, property_id: property }];

function total(scope, overrides = {}) {
  return {
    ...scope, es_total: true, desde: "2026-12-08 20:00:00.123456+00", hasta: "2026-12-08 21:00:00.123456+00",
    tareas_visibles: 12, activas: 8, por_revalidar: 2, bloqueadas_con_motivo: 3,
    bloqueadas_con_motivo_sin_responsable: 1, revisables_por_responsable_del_proyecto: 1,
    creadas_en_hora: 1, ultima_actualizacion_en_hora: 1, tareas_con_cambio_en_hora: 1,
    activas_bloqueadas: 3, activas_sin_estado: 1, activas_no_bloqueadas: 4, activas_no_bloqueadas_por_revalidar: 2,
    activas_no_bloqueadas_sin_marca_de_revalidacion: 1, activas_no_bloqueadas_revalidacion_desconocida: 1,
    cerradas_por_estado: 2, tareas_con_nota_de_cierre: 3, cerradas_con_nota: 1, cerradas_sin_nota: 1,
    ...overrides,
  };
}

test("adds only one total per selected scope, including a property-less scope", () => {
  const a = total(scopes[1], { tareas_visibles: "12", desde: "2026-12-08T14:00:00.123456-06:00",
                              hasta: "2026-12-08T15:00:00.123456-06:00" });
  const input = { scopes, rows: [{ ...a, es_total: false }, total(scopes[0]), a] };
  const result = verifyHourlyQueueTotals(input);
  assert.equal(result.scopes_checked, 2);
  assert.equal(result.totals.tareas_visibles, 24);
  assert.equal(result.totals.activas_no_bloqueadas_revalidacion_desconocida, 2);
  assert.equal(result.totals.cerradas_con_nota, 2);
  const path = fileURLToPath(new URL("../scripts/verify-hourly-queue-totals.mjs", import.meta.url));
  const run = spawnSync(process.execPath, [path, "-"], { input: JSON.stringify(input), encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  assert.deepEqual(JSON.parse(run.stdout), result);
});

test("requires a total from every expected scope exactly once", () => {
  const first = total(scopes[0]), second = total(scopes[1]);
  for (const input of [
    { scopes, rows: [] },
    { scopes: [], rows: [first] },
    { scopes: [scopes[0], scopes[0]], rows: [first] },
    { scopes, rows: [first, second, second] },
    { scopes, rows: [first] },
    { scopes, rows: [first, { ...second, es_total: false }] },
    { scopes, rows: [first, { ...second, es_total: "false" }] },
    { scopes, rows: [first, second, { ...second, es_total: false, org_id: otherOrg }] },
    { scopes: [{ org_id: org }], rows: [first] },
  ]) assert.throws(() => verifyHourlyQueueTotals(input));
});

test("a supplied empty-scope total is valid and differs from a missing observation", () => {
  const row = total(scopes[0]);
  for (const [key, value] of Object.entries(row)) {
    if (typeof value === "number") row[key] = 0;
  }
  const result = verifyHourlyQueueTotals({ scopes: [scopes[0]], rows: [row] });
  assert.equal(result.scopes_checked, 1);
  assert.ok(Object.values(result.totals).every(value => value === 0));
});

test("a different window, submillisecond skew and times without offsets fail", () => {
  const first = total(scopes[0]), second = total(scopes[1]);
  for (const [desde, hasta] of [
    ["2026-12-08T14:00:00.123455-06:00", "2026-12-08T15:00:00.123455-06:00"],
    ["2026-12-08T20:00:00.123456Z", "2026-12-08T21:00:01.123456Z"],
    ["2026-12-08T20:00:00", "2026-12-08T21:00:00"],
    ["2026-11-31T20:00:00Z", "2026-11-31T21:00:00Z"],
  ]) {
    assert.throws(() => verifyHourlyQueueTotals({ scopes, rows: [first, { ...second, desde, hasta }] }));
  }
  assert.throws(() => verifyHourlyQueueTotals({ scopes: [scopes[0]], rows: [
    { ...first, hasta: "2026-12-08T22:00:00.123456Z" },
  ] }));
});

test("rejects invalid or incomplete per-scope counts before summing", () => {
  const a = total(scopes[0]), b = total(scopes[1]);
  for (const changes of [
    { activas_bloqueadas: 2 }, { activas_no_bloqueadas_revalidacion_desconocida: 0 },
    { activas_no_bloqueadas_revalidacion_desconocida: undefined }, { activas: -1 },
    { por_revalidar: false }, { cerradas_sin_nota: 0 }, { cerradas_con_nota: 1.5 },
    { tareas_visibles: "9007199254740993" },
  ]) {
    assert.throws(() => verifyHourlyQueueTotals({ scopes, rows: [{ ...a, ...changes }, b] }));
  }
  // Opposite errors would cancel if only the consolidated active count were checked.
  assert.throws(() => verifyHourlyQueueTotals({ scopes, rows: [
    { ...a, activas: 7 }, { ...b, activas: 9 },
  ] }));
  assert.throws(() => verifyHourlyQueueTotals({ scopes, rows: [
    { ...a, tareas_visibles: Number.MAX_SAFE_INTEGER }, b,
  ] }));
});

test("reconciles reasons per scope, preserves historical reports and rejects mixed coverage", () => {
  const old = scopes.map(scope => total(scope));
  const verify = rows => verifyHourlyQueueTotals({ scopes, rows }).totals;
  assert.ok(!Object.hasOwn(verify(old), "sin_marca_con_motivo_de_bloqueo"));
  const current = scopes.map((scope, index) => total(scope, {
    sin_marca_con_motivo_de_bloqueo: String(index), sin_marca_sin_motivo_de_bloqueo: 1-index,
  }));
  assert.equal(verify(current).sin_marca_con_motivo_de_bloqueo,1);
  assert.equal(verify(current).sin_marca_sin_motivo_de_bloqueo,1);
  assert.throws(() => verify([old[0], current[1]]));
  assert.throws(() => verify([{...current[0],sin_marca_con_motivo_de_bloqueo: 1},current[1]]), /motivos/);
  assert.throws(() => verify([{...current[0],sin_marca_sin_motivo_de_bloqueo: undefined},current[1]]));
});
