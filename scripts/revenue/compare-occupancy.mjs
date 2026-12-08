import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

const DAY = 86_400_000;
const HELP = `Compara habitaciones ocupadas de dos exportaciones TSV diarias de la misma propiedad.
Uso: npm run --silent ocupacion:comparar -- --business libro.tsv --guests alojados.tsv --property CODIGO --from AAAA-MM-DD --to AAAA-MM-DD
Ejecutar sólo después de confirmar que ambos archivos corresponden al código de propiedad y periodo indicados. El TSV sin identificador de propiedad requiere esta declaración del operador.
Usar tablas UTF-8 delimitadas por tabuladores, una fila por día, con Fecha en DD/MM/AAAA o AAAA-MM-DD. BusinessOnTheBook usa exclusivamente OCC del primer bloque Fecha. Huéspedes alojados usa Habitaciones ocupadas. Los recuentos válidos son enteros no negativos escritos en cifras.
La salida JSON contiene coberturas, incidencias y fechas para revisar. Un valor nulo indica ausencia de un recuento válido. Se preservan los ceros. El comando sólo lee los archivos.
Salida 0: todos los días coinciden. 1: existen fechas para revisar. 2: entrada o alcance inválidos.\n`;

function isoDate(value) {
  const date = new Date(value + "T00:00:00Z");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10) === value ? value : null;
}

function sourceDate(value) {
  const local = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  return isoDate(local ? `${local[3]}-${local[2]}-${local[1]}` : value);
}

function requiredColumn(headers, label, source) {
  const index = headers.indexOf(label);
  if (index < 0 || index !== headers.lastIndexOf(label)) {
    throw new Error(`${source}: falta un encabezado único «${label}» en el bloque autorizado.`);
  }
  return index;
}

function readDaily(text, source, from, to) {
  const lines = text.replace(/^\uFEFF/, "").split(/\r\n|\n|\r/);
  const headers = lines.shift().split("\t").map((field) => field.trim());
  const firstDate = headers.indexOf("Fecha");
  if (firstDate < 0) throw new Error(`${source}: falta el encabezado Fecha.`);
  const secondDate = headers.indexOf("Fecha", firstDate + 1);
  const isBusiness = source === "business";
  const block = isBusiness && secondDate !== -1 ? headers.slice(firstDate, secondDate) : headers.slice(firstDate);
  if (!isBusiness) requiredColumn(headers, "Fecha", source);
  const countColumn = firstDate + requiredColumn(block, isBusiness ? "OCC" : "Habitaciones ocupadas", source);

  const dates = new Map();
  for (const [index, line] of lines.entries()) {
    if (!line.trim()) continue;
    const cells = line.split("\t");
    const field = cells[firstDate]?.trim() ?? "";
    if (field.toLowerCase() === "total") continue;
    const date = sourceDate(field);
    if (!date || date < from || date > to || cells.length > headers.length) {
      throw new Error(`${source}, línea ${index + 2}: fecha inválida, fuera del periodo o fila TSV desalineada.`);
    }
    const input = cells[countColumn]?.trim() ?? "";
    const valid = /^\d+$/.test(input) && Number.isSafeInteger(Number(input));
    const entry = dates.get(date) ?? { rows: 0, count: null, issues: [] };
    entry.rows++;
    if (entry.rows === 2) entry.issues.push("duplicate_date");
    const issue = !input ? "missing_count" : !valid ? "invalid_count" : null;
    if (issue && !entry.issues.includes(issue)) entry.issues.push(issue);
    entry.count = valid && entry.rows === 1 ? Number(input) : null;
    dates.set(date, entry);
  }
  return dates;
}

export function compareOccupancy({ business, guests, property, from, to }) {
  if (!property?.trim() || !isoDate(from) || !isoDate(to) || from > to) {
    throw new Error("Indique una propiedad confirmada y un periodo ISO válido con inicio ≤ fin.");
  }
  const booked = readDaily(business, "business", from, to);
  const housed = readDaily(guests, "guests", from, to);
  const coverage = {
    expected_days: 0, business_dates: booked.size, guest_dates: housed.size, dates_in_both: 0,
    comparable: 0, equal: 0, different: 0, business_only: 0, guests_only: 0, missing_both: 0, invalid_in_overlap: 0,
  };
  const review = [];
  for (let time = Date.parse(from); time <= Date.parse(to); time += DAY) {
    coverage.expected_days++;
    const date = new Date(time).toISOString().slice(0, 10);
    const left = booked.get(date);
    const right = housed.get(date);
    let status;
    if (left && right) {
      coverage.dates_in_both++;
      if (left.issues.length || right.issues.length) status = "invalid_in_overlap";
      else {
        coverage.comparable++;
        status = left.count === right.count ? "equal" : "different";
      }
    } else if (left) status = "business_only";
    else if (right) status = "guests_only";
    else status = "missing_both";
    coverage[status]++;
    if (status !== "equal") {
      review.push({ date, status, business: left ?? null, guests: right ?? null });
    }
  }
  return { property: property.trim(), from, to, coverage, review };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    const { values } = parseArgs({ options: {
      business: { type: "string" }, guests: { type: "string" }, property: { type: "string" },
      from: { type: "string" }, to: { type: "string" }, help: { type: "boolean", short: "h" },
    } });
    if (values.help) process.stdout.write(HELP);
    else {
      if (!values.business || !values.guests) throw new Error("Indique los dos archivos TSV.");
      const report = compareOccupancy({ ...values,
        business: readFileSync(values.business, "utf8"), guests: readFileSync(values.guests, "utf8"),
      });
      console.log(JSON.stringify(report, null, 2));
      process.exitCode = report.review.length ? 1 : 0;
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
