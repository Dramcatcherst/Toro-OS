import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { reviewSales } from '../scripts/revenue/review-sales.mjs';

const base = {
  propiedad: 'hotel', referencia: 'kross/corte-A', corte: '2026-12-07',
  ventana_base: '2026-11-10/2026-12-07',
  base_observada: {
    brutas: 103, netas: 86, booking_brutas: 73, booking_netas: 60, frontoffice_brutas: 28,
    frontoffice_netas: 26, motor_brutas: 1, motor_netas: 0, airbnb_brutas: 1, airbnb_netas: 0,
    por_canal: { Booking: 9, FrontOffice: 3, Motor: 0 }, reservas_con_cargo_opcional: 12,
    cargos_opcionales: 19, usd_cargado: 575, pagadas: null,
  },
};

function current(counts = {}) {
  return {
    propiedad: 'hotel', referencia: 'kross/corte-B', corte: '2027-01-04',
    ventana_base: '2026-12-08/2027-01-04', base_observada: counts,
  };
}

test('base nativa: conserva ceros reales, pagos desconocidos y penetración por reservas únicas', () => {
  const report = reviewSales(base);
  assert.equal(report.estado, 'solo_base');
  assert.equal(report.actual, null);
  assert.equal(report.comparacion, null);
  assert.equal(report.base.ventana.dias, 28);
  assert.equal(report.base.base_observada.motor_netas, 0);
  assert.equal(report.base.base_observada.usd_cargado, 575);
  assert.equal(report.base.penetracion_cargos_pct, 13.95);
  assert.deepEqual(report.base.penetracion_cargos_por_canal_pct, { Booking: 15, FrontOffice: 11.54, Motor: null, Airbnb: null });
  assert.equal(report.base.penetracion_pagadas_pct, null);
  assert.equal(report.base.base_observada.pagadas, null);
});

test('cero directo informa diferencia de unidades; aspiración de cargos no equivale a pagos', () => {
  const after = current({ netas: 90, motor_netas: 1, reservas_con_cargo_opcional: 18, por_canal: { Booking: 11, Otro: 7 } });
  const { comparacion, estado } = reviewSales(base, after);
  assert.equal(estado, 'ventanas_completas');
  assert.deepEqual(comparacion.motor_netas, { base: 0, actual: 1, diferencia_absoluta: 1, variacion_pct: null, objetivo_pct: 20, objetivo_cumplido: null });
  assert.equal(comparacion.reservas_con_cargo_opcional.variacion_pct, 50);
  assert.equal(comparacion.pagadas.objetivo_cumplido, null);
  assert.equal(comparacion.por_canal.Otro.diferencia_absoluta, null);
  assert.equal(comparacion.por_canal.FrontOffice.actual, null);
  assert.equal(comparacion.por_canal.Booking.diferencia_absoluta, 2);
});

test('mide ambas metas contra su propia base y muestra pagos conciliados por canal', () => {
  const before = { ...base, referencia_conciliacion: 'recibo-A', base_observada: { netas: 40, motor_netas: 5, reservas_con_cargo_opcional: 10, pagadas: 8, pagadas_por_canal: { Motor: 2 } } };
  const after = { ...current({ netas: 48, motor_netas: 6, reservas_con_cargo_opcional: 20, pagadas: 12, pagadas_por_canal: { Motor: 3 } }), referencia_conciliacion: 'recibo-B' };
  const report = reviewSales(before, after);
  assert.equal(report.comparacion.motor_netas.objetivo_cumplido, true);
  assert.deepEqual(report.comparacion.pagadas, { base: 8, actual: 12, diferencia_absoluta: 4, variacion_pct: 50, objetivo_pct: 50, objetivo_cumplido: true });
  assert.equal(report.base.penetracion_pagadas_pct, 20);
  assert.equal(report.actual.penetracion_pagadas_por_canal_pct.Motor, 50);
  assert.deepEqual(report.comparacion.pagadas_por_canal.Motor, { base: 2, actual: 3, diferencia_absoluta: 1, variacion_pct: 50, objetivo_pct: 50, objetivo_cumplido: true });
  assert.equal(reviewSales(before, { ...after, base_observada: { pagadas: 7 } }).comparacion.pagadas.objetivo_cumplido, false);
});

test('distingue cero verificado, ausencia de numerador y denominador cero', () => {
  const zero = { ...base, base_observada: { netas: 0, motor_netas: 0, reservas_con_cargo_opcional: 0, pagadas: 0 }, referencia_conciliacion: 'cero verificado' };
  assert.equal(reviewSales(zero).base.penetracion_cargos_pct, null);
  assert.equal(reviewSales(zero).base.penetracion_pagadas_pct, null);
  const partial = reviewSales({ ...base, base_observada: { netas: 5, motor_netas: 5, pagadas: 0 }, referencia_conciliacion: 'recibo' }).base;
  assert.equal(partial.penetracion_pagadas_pct, 0);
  assert.equal(partial.penetracion_cargos_por_canal_pct.Motor, null);
  assert.equal(partial.base_observada.cargos_opcionales, null);
});

test('permite una lectura parcial, suprime la variación hasta el cierre en Costa Rica', () => {
  const at = corte => reviewSales(base, { ...current({ motor_netas: 1 }), corte });
  assert.equal(at('2026-12-08').comparacion, null);
  assert.equal(at('2027-01-05T05:59:59.998Z').estado, 'ventana_incompleta');
  assert.equal(at('2027-01-04T23:59:59.999-06:00').estado, 'ventanas_completas');
  assert.equal(at('2027-01-05T06:00:00.000000Z').estado, 'ventanas_completas');
  assert.equal(reviewSales({ ...base, corte: '2026-12-06' }, current()).comparacion, null);
});

test('cuenta días completos posteriores al cierre; conserva unidades y suprime metas con distinta madurez', () => {
  const before = { ...base, referencia_conciliacion: 'A', base_observada: { pagadas: 8, motor_netas: 0, pagadas_por_canal: { Motor: 0 } }, corte: '2026-12-21' };
  const after = { ...current({ pagadas: 12, motor_netas: 5, pagadas_por_canal: { Motor: 1 } }), referencia_conciliacion: 'B' };
  const report = reviewSales(before, after);
  assert.equal(report.estado, 'madurez_distinta');
  assert.equal(report.base.ventana.dias_cerrados_desde_fin, 14);
  assert.equal(report.actual.ventana.dias_cerrados_desde_fin, 0);
  assert.equal(report.comparacion.pagadas.variacion_pct, null);
  assert.equal(report.comparacion.pagadas.objetivo_cumplido, null);
  assert.equal(report.comparacion.pagadas_por_canal.Motor.diferencia_absoluta, 1);
  assert.equal(report.comparacion.motor_netas.diferencia_absoluta, 5);
  const sameAge = reviewSales({ ...base, corte: '2026-12-08T01:00:00-06:00' }, current());
  assert.equal(sameAge.estado, 'ventanas_completas');
});

test('rechaza variantes de un mismo canal dentro de un corte o entre ventanas', () => {
  assert.throws(() => reviewSales({ ...base, base_observada: { por_canal: { Booking: 3, booking: 1 } } }), /etiqueta/);
  assert.throws(() => reviewSales({ ...base, base_observada: { por_canal: { Agencia: 3, AGENCIA: 1 } } }), /etiqueta/);
  assert.throws(() => reviewSales({ ...base, base_observada: { por_canal: { Agencia: 2 } } }, current({ por_canal: { agencia: 3 } })), /etiqueta/);
});

test('rechaza ventanas incompatibles y fechas ambiguas o imposibles', () => {
  for (const overrides of [
    { propiedad: 'otro' }, { referencia: ' ' }, { ventana_base: '2026-11-10/2026-12-07' },
    { ventana_base: '2026-12-07/2027-01-03' }, { ventana_base: '2026-12-08/2027-01-03' },
    { ventana_base: '2027-02-30/2027-03-29' }, { corte: '2027-02-30' },
    { corte: '2026-12-07' }, { corte: '2027-01-05T00:00:00' }, { corte: '2027-01-05T24:01:00Z' },
  ]) assert.throws(() => reviewSales(base, { ...current(), ...overrides }));
});

test('omite desglose desconocido sin inventar canales; permite desgloses parciales', () => {
  const { base: cut, comparacion } = reviewSales({ ...base, base_observada: { netas: 5, motor_netas: 1 } }, current());
  assert.equal(cut.base_observada.por_canal, null);
  assert.equal(comparacion.por_canal, null);
  assert.equal(cut.penetracion_cargos_por_canal_pct.Motor, null);
  assert.doesNotThrow(() => reviewSales({ ...base, base_observada: { netas: 7, booking_netas: 3, reservas_con_cargo_opcional: 5, por_canal: { Booking: 2, Otro: null } } }));
});

test('impide contabilizar cobros sin conciliación o cantidades incompatibles', () => {
  for (const counts of [
    { pagadas: 0 }, { pagadas_por_canal: { Motor: 0 } }, { netas: -1 }, { netas: 1.2 }, { motor_netas: '1' },
    { netas: 3, brutas: 2 }, { motor_netas: 2, motor_brutas: 1 }, { netas: 5, booking_netas: 4, motor_netas: 2 },
    { reservas_con_cargo_opcional: 8, netas: 7 }, { reservas_con_cargo_opcional: 3, cargos_opcionales: 2 },
    { netas: 10, booking_netas: 9, por_canal: { Booking: 1 }, reservas_con_cargo_opcional: 3 },
    { por_canal: { Booking: 5 }, booking_netas: 4 }, { por_canal: { Otro: 3 }, reservas_con_cargo_opcional: 2 },
    { cargos_opcionales: 0, usd_cargado: 1 }, { reservas_con_cargo_opcional: 0, cargos_opcionales: 2 },
  ]) assert.throws(() => reviewSales({ ...base, base_observada: counts }));
  assert.throws(() => reviewSales({ ...base, referencia_conciliacion: 'recibo', base_observada: { pagadas: 2, reservas_con_cargo_opcional: 1 } }));
  assert.throws(() => reviewSales({ ...base, referencia_conciliacion: 'recibo', base_observada: { pagadas: 1, pagadas_por_canal: { Motor: 2 } } }));
});

test('CLI lee el archivo y devuelve JSON, errores de entrada tienen salida 2', t => {
  const dir = mkdtempSync(join(tmpdir(), 'cortes-muestra-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const script = fileURLToPath(new URL('../scripts/revenue/review-sales.mjs', import.meta.url));
  const file = join(dir, 'corte.json');
  writeFileSync(file, JSON.stringify(base));
  const ok = spawnSync(process.execPath, [script, '--base', file], { encoding: 'utf8' });
  assert.equal(ok.status, 0);
  assert.equal(JSON.parse(ok.stdout).base.penetracion_cargos_pct, 13.95);
  const bad = spawnSync(process.execPath, [script, '--base', file, '--actual', file], { encoding: 'utf8' });
  assert.equal(bad.status, 2);
  assert.match(bad.stderr, /posterior/);
});

test('rechaza pagos de otro canal cuando el total de reservas con cargo ya está explicado', () => {
  for (const [charged, paid] of [
    [{ Booking: 1 }, { Motor: 1 }],
    [{ Agencia: 1 }, { Motor: 1 }],
    [{ Booking: 1, Motor: null }, { Motor: 1 }],
  ]) {
    assert.throws(() => reviewSales({ ...base, referencia_conciliacion: 'fixture-recibo',
      base_observada: { netas: 10, reservas_con_cargo_opcional: 1, pagadas: 1,
        por_canal: charged, pagadas_por_canal: paid },
    }), /reservas con cargo/);
  }
});

test('conserva los desgloses parciales compatibles sin sumar dos veces el mismo canal', () => {
  for (const [charged, paid, total] of [
    [{ Booking: 2 }, { Booking: 1 }, 2],
    [{ Booking: 1 }, { Motor: 1 }, 2],
    [{ Booking: 1, Motor: null }, { Motor: 1 }, null],
  ]) {
    const report = reviewSales({ ...base, referencia_conciliacion: 'fixture-recibo',
      base_observada: { netas: 10, reservas_con_cargo_opcional: total, pagadas: 1,
        por_canal: charged, pagadas_por_canal: paid },
    });
    assert.equal(report.base.base_observada.reservas_con_cargo_opcional, total);
    assert.deepEqual(report.base.base_observada.por_canal, charged);
  }
});
