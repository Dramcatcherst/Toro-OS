import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const day = 86400000;
const channels = { Booking: 'booking', FrontOffice: 'frontoffice', Motor: 'motor', Airbnb: 'airbnb' };
const totals = ['brutas', 'netas', 'reservas_con_cargo_opcional', 'cargos_opcionales', 'usd_cargado', 'pagadas'];
const channelTotals = Object.values(channels).flatMap(channel => [channel + '_brutas', channel + '_netas']);
const help = 'npm run --silent ventas:revisar -- --base <corte.json> [--actual <corte.json>]';

function asObject(value, field) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error(field + ' debe ser un objeto');
  return value;
}

function asText(value, field) {
  if (typeof value !== 'string' || !value.trim()) throw Error('Falta ' + field);
  return value.trim();
}

function dateDay(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw Error('Fecha ISO inválida: ' + value);
  const parsed = Date.parse(value + 'T00:00:00Z');
  if (!Number.isFinite(parsed) || new Date(parsed).toISOString().slice(0, 10) !== value) throw Error('Día inválido: ' + value);
  return parsed;
}

function coverage(window, cutoff) {
  const bounds = window.split('/');
  if (bounds.length !== 2) throw Error('ventana_base requiere inicio/fin');
  const [start, end] = bounds.map(dateDay);
  if (start > end) throw Error('La ventana está invertida');
  const localStart = Date.parse(bounds[0] + 'T00:00:00-06:00');
  const localEnd = Date.parse(bounds[1] + 'T00:00:00-06:00') + day - 1;
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(cutoff);
  if (!dateOnly && !/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,9})?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/.test(cutoff)) {
    throw Error('corte requiere un día ISO o una hora ISO con zona');
  }
  dateDay(cutoff.slice(0, 10));
  const instant = dateOnly ? Date.parse(cutoff + 'T00:00:00-06:00') + day - 1 : Date.parse(cutoff);
  if (!Number.isFinite(instant) || instant < localStart) throw Error('El corte debe alcanzar el inicio de la ventana');
  const completa = instant >= localEnd;
  const dias_cerrados_desde_fin = completa ? Math.floor((instant - localEnd) / day) : null;
  return { inicio: bounds[0], fin: bounds[1], dias: (end - start) / day + 1, completa, dias_cerrados_desde_fin };
}

function quantity(value, field, money = false) {
  if (value == null) return null;
  if (!(money ? Number.isFinite(value) : Number.isSafeInteger(value)) || value < 0) {
    throw Error(field + ' debe ser una cantidad no negativa' + (money ? '' : ' y entera'));
  }
  return value;
}

function atMost(value, limit, message) {
  if (value != null && limit != null && value > limit) throw Error(message);
}

function knownSum(values) {
  return values.reduce((sum, value) => sum + (value ?? 0), 0);
}

function breakdown(values, field) {
  if (values == null) return null;
  return Object.fromEntries(Object.entries(asObject(values, field)).map(([label, value]) => {
    if (!label.trim() || label !== label.trim()) throw Error('Etiqueta de canal inválida en ' + field);
    return [label, quantity(value, field + '.' + label)];
  }));
}

function checkChannelLabels(...groups) {
  const labels = new Map();
  for (const group of [channels, ...groups]) {
    for (const label of Object.keys(group ?? {})) {
      const key = label.normalize('NFKC').toLocaleLowerCase('es');
      if (labels.has(key) && labels.get(key) !== label) throw Error('Use una sola etiqueta para el canal: ' + labels.get(key));
      labels.set(key, label);
    }
  }
}

function channelValue(group, label) {
  return group != null && Object.hasOwn(group, label) ? group[label] : null;
}

function penetration(count, net) {
  return count != null && net > 0 ? round(100 * count / net) : null;
}

function validateBreakdown(group, total, values) {
  const entries = Object.entries(group ?? {});
  const minimum = knownSum(Object.values(group ?? {}));
  atMost(minimum, values.netas, 'El desglose supera netas');
  atMost(minimum, total, 'El desglose supera su total');
  if (total == null || values.netas == null) return;
  // Las netas de canales sin desglose aún podrían explicar parte del total.
  let maxPossible = values.netas;
  for (const [label, count] of entries) {
    const prefix = channelValue(channels, label);
    const net = prefix ? values[prefix + '_netas'] : null;
    if (count != null && net != null) maxPossible -= net - count;
  }
  atMost(total, maxPossible, 'El desglose es insuficiente para explicar el total');
}

function penetrationByChannel(group, values) {
  const labels = new Set([...Object.keys(channels), ...Object.keys(group ?? {})]);
  return Object.fromEntries([...labels].map(label => {
    const prefix = channelValue(channels, label);
    return [label, penetration(channelValue(group, label), prefix ? values[prefix + '_netas'] : null)];
  }));
}

function round(value) {
  return Math.round(value * 100) / 100;
}

function snapshot(input) {
  const raw = asObject(input, 'El corte');
  const propiedad = asText(raw.propiedad, 'propiedad');
  const referencia = asText(raw.referencia, 'referencia');
  const corte = asText(raw.corte, 'corte');
  const ventana = coverage(asText(raw.ventana_base, 'ventana_base'), corte);
  const row = asObject(raw.base_observada, 'base_observada');
  const values = Object.fromEntries([...totals, ...channelTotals].map(field => [field, quantity(row[field], field, field === 'usd_cargado')]));
  const charged = breakdown(row.por_canal, 'por_canal');
  const paid = breakdown(row.pagadas_por_canal, 'pagadas_por_canal');
  checkChannelLabels(charged, paid);
  const paidReference = raw.referencia_conciliacion == null ? null : asText(raw.referencia_conciliacion, 'referencia_conciliacion');
  if ((values.pagadas !== null || Object.values(paid ?? {}).some(v => v !== null)) && !paidReference) {
    throw Error('Un conteo de pagadas requiere referencia_conciliacion');
  }

  atMost(values.netas, values.brutas, 'netas supera brutas');
  atMost(values.reservas_con_cargo_opcional, values.netas, 'Reservas con cargo supera netas');
  atMost(values.reservas_con_cargo_opcional, values.cargos_opcionales, 'Faltan líneas para las reservas con cargo');
  atMost(values.pagadas, values.reservas_con_cargo_opcional, 'Pagadas supera reservas con cargo');
  atMost(values.pagadas, values.netas, 'Pagadas supera netas');
  if (values.cargos_opcionales > 0 && values.reservas_con_cargo_opcional === 0) throw Error('Hay líneas con cero reservas con cargo');
  if (values.usd_cargado > 0 && (values.cargos_opcionales === 0 || values.reservas_con_cargo_opcional === 0)) throw Error('Hay importe sin cargos');
  for (const kind of ['brutas', 'netas']) {
    atMost(knownSum(Object.values(channels).map(prefix => values[prefix + '_' + kind])), values[kind], 'La suma por canal supera ' + kind);
  }
  for (const prefix of Object.values(channels)) atMost(values[prefix + '_netas'], values[prefix + '_brutas'], prefix + ': netas supera brutas');
  validateBreakdown(charged, values.reservas_con_cargo_opcional, values);
  validateBreakdown(paid, values.pagadas, values);
  atMost(knownSum(Object.values(paid ?? {})), values.reservas_con_cargo_opcional, 'pagadas_por_canal supera reservas con cargo');
  for (const label of new Set([...Object.keys(charged ?? {}), ...Object.keys(paid ?? {})])) {
    const net = Object.hasOwn(channels, label) ? values[channels[label] + '_netas'] : null;
    atMost(channelValue(charged, label), net, label + ': reservas con cargo supera netas');
    atMost(channelValue(paid, label), net, label + ': reservas pagadas supera netas');
    atMost(channelValue(paid, label), channelValue(charged, label), label + ': pagadas supera reservas con cargo');
  }
  // Cada reserva pagada también tiene cargo en su propio canal. Los desgloses
  // parciales deben poder coexistir dentro del total, sin duplicar el solape.
  const labels = new Set([...Object.keys(charged ?? {}), ...Object.keys(paid ?? {})]);
  const requiredCharged = knownSum([...labels].map(label =>
    Math.max(channelValue(charged, label) ?? 0, channelValue(paid, label) ?? 0)));
  atMost(requiredCharged, values.reservas_con_cargo_opcional,
    'Los desgloses por canal requieren más reservas con cargo que el total');
  return {
    propiedad, referencia, corte, ventana, referencia_conciliacion: paidReference,
    base_observada: { ...values, por_canal: charged, pagadas_por_canal: paid },
    penetracion_cargos_pct: penetration(values.reservas_con_cargo_opcional, values.netas),
    penetracion_cargos_por_canal_pct: penetrationByChannel(charged, values),
    penetracion_pagadas_pct: penetration(values.pagadas, values.netas),
    penetracion_pagadas_por_canal_pct: penetrationByChannel(paid, values),
  };
}

function change(base, actual, comparable, target) {
  const known = base != null && actual != null;
  const difference = known ? actual - base : null;
  const relative = comparable && known && base > 0 ? 100 * difference / base : null;
  return { base: base ?? null, actual: actual ?? null, diferencia_absoluta: known ? round(difference) : null,
    variacion_pct: relative === null ? null : round(relative),
    ...(target == null ? {} : { objetivo_pct: target, objetivo_cumplido: relative === null ? null : relative >= target }) };
}

function channelChanges(base, actual, comparable, targets = {}) {
  if (base == null && actual == null) return null;
  const keys = new Set([...Object.keys(base ?? {}), ...Object.keys(actual ?? {})]);
  return Object.fromEntries([...keys].map(label => [label, change(channelValue(base, label), channelValue(actual, label), comparable, channelValue(targets, label))]));
}

export function reviewSales(baseline, current) {
  const base = snapshot(baseline);
  if (current === undefined) return { base, actual: null, estado: 'solo_base', comparacion: null };
  const actual = snapshot(current);
  if (base.propiedad !== actual.propiedad) throw Error('Los cortes deben corresponder a la misma propiedad');
  if (base.ventana.dias !== actual.ventana.dias) throw Error('Las ventanas deben tener igual duración');
  if (actual.ventana.inicio <= base.ventana.fin) throw Error('La ventana actual debe ser posterior y sin solapamiento');
  const previous = base.base_observada;
  const next = actual.base_observada;
  checkChannelLabels(previous.por_canal, previous.pagadas_por_canal, next.por_canal, next.pagadas_por_canal);
  if (!base.ventana.completa || !actual.ventana.completa) return { base, actual, estado: 'ventana_incompleta', comparacion: null };
  const comparable = base.ventana.dias_cerrados_desde_fin === actual.ventana.dias_cerrados_desde_fin;
  const comparacion = Object.fromEntries([...totals, ...channelTotals].map(field => {
    const target = field === 'motor_netas' ? 20 : field === 'pagadas' ? 50 : null;
    return [field, change(previous[field], next[field], comparable, target)];
  }));
  comparacion.por_canal = channelChanges(previous.por_canal, next.por_canal, comparable);
  comparacion.pagadas_por_canal = channelChanges(previous.pagadas_por_canal, next.pagadas_por_canal, comparable, { Motor: 50 });
  return { base, actual, estado: comparable ? 'ventanas_completas' : 'madurez_distinta', comparacion };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const { values } = parseArgs({ options: { base: { type: 'string' }, actual: { type: 'string' }, help: { type: 'boolean' } } });
    if (values.help) console.log(help);
    else {
      if (!values.base) throw Error(help);
      const read = path => JSON.parse(readFileSync(path, 'utf8'));
      console.log(JSON.stringify(reviewSales(read(values.base), values.actual ? read(values.actual) : undefined), null, 2));
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
