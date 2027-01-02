// node scripts/verify-hourly-queue-totals.mjs input.json (or - for stdin)
// Input: {scopes: [{org_id: UUID, property_id: UUID | null}], rows: [...]}
// rows contains the results of TORO_COLA_HORARIA_POR_AMBITO.sql from one window.
// Scope membership and window are checked on every row; only es_total=true is added.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const COUNTERS = [
  "tareas_visibles", "activas", "por_revalidar", "bloqueadas_con_motivo",
  "bloqueadas_con_motivo_sin_responsable", "revisables_por_responsable_del_proyecto",
  "creadas_en_hora", "ultima_actualizacion_en_hora", "tareas_con_cambio_en_hora",
  "activas_bloqueadas", "activas_sin_estado", "activas_no_bloqueadas",
  "activas_no_bloqueadas_por_revalidar", "activas_no_bloqueadas_sin_marca_de_revalidacion",
  "activas_no_bloqueadas_revalidacion_desconocida", "cerradas_por_estado",
  "tareas_con_nota_de_cierre", "cerradas_con_nota", "cerradas_sin_nota",
];

// Historical reports have neither column. Never infer that missing reasons equal zero.
const REASONS = ["sin_marca_con_motivo_de_bloqueo", "sin_marca_sin_motivo_de_bloqueo"];

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function scopeKey(scope) {
  if (typeof scope?.org_id !== "string" || !UUID.test(scope.org_id)
      || (scope.property_id !== null && (typeof scope.property_id !== "string" || !UUID.test(scope.property_id)))) {
    throw new Error("El ámbito requiere org_id y property_id explícitos (UUID o propiedad nula).");
  }
  return JSON.stringify([scope.org_id.toLowerCase(), scope.property_id?.toLowerCase() ?? null]);
}

// PostgreSQL timestamptz has microsecond precision and may use +00 instead of +00:00.
function instantMicros(value) {
  const parts = typeof value === "string" && /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2}:\d{2})(?:\.(\d{1,6}))?(Z|[+-]\d{2}(?::?\d{2})?)$/.exec(value);
  if (!parts) throw new Error("Se esperaba una fecha y hora con zona explícita.");
  const [, day, time, fraction = "", zone] = parts;
  const seconds = day + "T" + time;
  const z = zone.length === 3 ? zone + ":00" : zone;
  const milliseconds = Date.parse(seconds + z);
  const localClock = Date.parse(seconds + "Z");
  if (!Number.isFinite(milliseconds) || !Number.isFinite(localClock)
      || new Date(localClock).toISOString().slice(0, 19) !== seconds) {
    throw new Error("Fecha u hora de la ventana inválida.");
  }
  return BigInt(milliseconds) * 1000n + BigInt(fraction.padEnd(6, "0"));
}

function count(value, column) {
  if (typeof value === "string" && /^\d+$/.test(value)) value = Number(value);
  if (!Number.isSafeInteger(value) || value < 0) throw new Error("Conteo inválido: " + column);
  return value;
}

function checkCounts(n) {
  if (n.activas > n.tareas_visibles
      || n.activas !== n.activas_bloqueadas + n.activas_sin_estado + n.activas_no_bloqueadas) {
    throw new Error("Las categorías de tareas activas no cuadran con el total del ámbito.");
  }
  if (n.activas_no_bloqueadas !== n.activas_no_bloqueadas_por_revalidar
      + n.activas_no_bloqueadas_sin_marca_de_revalidacion + n.activas_no_bloqueadas_revalidacion_desconocida) {
    throw new Error("Las tres marcas de revalidación no cuadran con las activas sin bloqueo.");
  }
  if (Object.hasOwn(n, REASONS[0]) && n.activas_no_bloqueadas_sin_marca_de_revalidacion !==
      n.sin_marca_con_motivo_de_bloqueo + n.sin_marca_sin_motivo_de_bloqueo) {
    throw new Error("Los motivos de bloqueo no cuadran con las activas sin marca de revalidación.");
  }
  if (n.cerradas_por_estado !== n.cerradas_con_nota + n.cerradas_sin_nota
      || n.cerradas_con_nota > n.tareas_con_nota_de_cierre) {
    throw new Error("Los estados de cierre y las notas no cuadran.");
  }
  if (COUNTERS.some(key => n[key] > n.tareas_visibles)) {
    throw new Error("Un conteo supera el universo del ámbito.");
  }
}

export function verifyHourlyQueueTotals({ scopes, rows }) {
  if (!Array.isArray(scopes) || !scopes.length || !Array.isArray(rows) || !rows.length) {
    throw new Error("Se requieren ámbitos y filas para verificar la cobertura.");
  }
  const expected = new Set(scopes.map(scopeKey));
  if (expected.size !== scopes.length) throw new Error("Ámbito repetido en la selección.");
  const received = new Set();
  const hasReasons = rows.some(row => row?.es_total === true && REASONS.some(key => Object.hasOwn(row, key)));
  const columns = hasReasons ? [...COUNTERS, ...REASONS] : COUNTERS;
  const totals = Object.fromEntries(columns.map(key => [key, 0]));
  const start = instantMicros(rows[0]?.desde);
  const end = instantMicros(rows[0]?.hasta);
  if (end - start !== 3_600_000_000n) throw new Error("La ventana debe durar exactamente una hora.");
  for (const row of rows) {
    const key = scopeKey(row);
    if (!expected.has(key)) throw new Error("Ámbito inesperado.");
    if (instantMicros(row.desde) !== start || instantMicros(row.hasta) !== end) {
      throw new Error("Las filas pertenecen a ventanas distintas.");
    }
    if (typeof row.es_total !== "boolean") throw new Error("Falta la marca booleana es_total.");
    if (!row.es_total) continue;
    if (received.has(key)) throw new Error("Total repetido para un ámbito.");
    received.add(key);
    const counters = Object.fromEntries(columns.map(column => [column, count(row[column], column)]));
    checkCounts(counters);
    for (const column of columns) totals[column] = count(totals[column] + counters[column], column);
  }
  if (received.size !== expected.size) throw new Error("Falta el total de al menos un ámbito esperado.");
  checkCounts(totals);
  return { scopes_checked: received.size, desde: rows[0].desde, hasta: rows[0].hasta, totals };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    const [, , filename] = process.argv;
    if (!filename || process.argv.length !== 3) throw new Error("Uso: verify-hourly-queue-totals.mjs archivo.json | -");
    const input = JSON.parse(readFileSync(filename === "-" ? 0 : filename, "utf8"));
    console.log(JSON.stringify(verifyHourlyQueueTotals(input)));
  } catch (error) {
    console.error(error instanceof SyntaxError ? "La entrada debe ser JSON válido." : error.message);
    process.exitCode = 1;
  }
}
