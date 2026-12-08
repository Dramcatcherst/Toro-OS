const catalog =
  "https://github.com/Dramcatcherst/Toro-OS/blob/main/docs/product/TORO_CATALOGO_DE_EJECUCION.md";
export const interventionIndex = catalog + "#intervenciones-prioritarias-del-hotel";

export type PlanIntervention = {
  id: string;
  priority: string;
  improvement: string;
  simplification: string;
  standard: string;
  owner: string;
  trigger: string;
  evidence: string;
  area?: string;
};
export type InterventionCatalog = { revision: string; rows: PlanIntervention[] };

export function interventionLink(id: string) {
  return catalog + "#" + id.toLowerCase();
}

function plainCell(value: string) {
  return value
    .trim()
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*|`/g, "");
}

export function parseInterventions(markdown: string): PlanIntervention[] | null {
  const section = markdown.split(/^## Intervenciones prioritarias del hotel\s*$/m)[1]?.split(/^## /m)[0];
  const header =
    "| ID | Prioridad | Mejora | Simplificación | Estándar | Responsable | Cuándo aplicarlo | Cómo comprobarlo |";
  if (!section) return null;
  let knownTable = false;
  let area: string | undefined;
  const rows: PlanIntervention[] = [];
  for (const line of section.split(/\r?\n/)) {
    if (line.startsWith("### ")) {
      area = line.match(/^### (.{1,100}?) · IP\d{2}–IP\d{2}\s*$/)?.[1];
    }
    if (!line.startsWith("|")) {
      knownTable = false;
      continue;
    }
    if (line.startsWith("| ID |")) {
      knownTable = line.trim() === header;
      continue;
    }
    const cells = line
      .slice(1, line.lastIndexOf("|"))
      .split(/(?<!\\)\|/)
      .map((value) => plainCell(value.replace(/\\\|/g, "|")));
    const [id, priority, sourceImprovement, simplification, standard, owner, trigger, evidence] = cells;
    if (!/^IP\d{2}$/.test(id)) continue;
    if (!knownTable) return null;
    const anchored = sourceImprovement?.match(/^<a (?:id|name)="(ip\d{2})"><\/a>\s*(.+)$/);
    if (
      !anchored ||
      anchored[1] !== id.toLowerCase() ||
      cells.length !== 8 ||
      cells.some((cell) => !cell || cell.length > 1500) ||
      !/^P[012]$/.test(priority)
    )
      return null;
    const improvement = anchored[2];
    rows.push({ id, priority, improvement, simplification, standard, owner, trigger, evidence, area });
  }
  rows.sort((a, b) => a.id.localeCompare(b.id));
  if (rows.length !== 50 || !rows.every((row, i) => row.id === "IP" + String(i + 1).padStart(2, "0")))
    return null;
  return rows;
}

const normalize = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
export function matchingInterventions(rows: PlanIntervention[], query: string) {
  const term = normalize(query);
  const code = term.match(/^(?:ip\s*[- ]?\s*)?(\d{1,2})$/i);
  if (code) return rows.filter((row) => row.id === "IP" + code[1].padStart(2, "0"));
  const terms = term.split(/\s+/);
  return rows.filter((row) => {
    const content = normalize(Object.values(row).join(" "));
    return terms.every((word) => content.includes(word));
  });
}

// References in the official matrix are terminal H, EJEC/M and S identifiers.
// Keep destinations within the two canonical documents.
export function interventionReference(text: string) {
  const code = text.match(/(?:^|\s)(H\d{2,3}|EJEC\/M\d{3}|S\d{3})$/)?.[1];
  if (!code) return null;
  const href = code.startsWith("H")
    ? catalog.replace("TORO_CATALOGO_DE_EJECUCION.md", "TORO_BRAIN_GENERAL_PLAN.md") + "#" + code.toLowerCase()
    : catalog + "#" + code.toLowerCase().replace("/", "-");
  return { code, href };
}

export function interventionHandoff(row: PlanIntervention, revision: string) {
  return [
    row.id + " · " + row.priority,
    "Mejora: " + row.improvement,
    "Paso que se quita: " + row.simplification,
    "Estándar: " + row.standard,
    "Responsable: " + row.owner,
    "Cuándo aplicarlo: " + row.trigger,
    "Prueba que pide el estándar: " + row.evidence,
    "Fuente: " + interventionLink(row.id),
    "Versión del archivo: " + revision,
  ].join("\n");
}
