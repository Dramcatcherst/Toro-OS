import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { parseInterventions, matchingInterventions, interventionHandoff, interventionReference } from "./plan-interventions";
import { readPlanInterventions } from "./plan-interventions-server";

const header =
  "| ID | Prioridad | Mejora | Simplificación | Estándar | Responsable | Cuándo aplicarlo | Cómo comprobarlo |";
function exampleRow(i: number) {
  const key = "IP" + String(i).padStart(2, "0");
  return `| ${key} | P1 | <a name="${key.toLowerCase()}"></a>Preparar habitación ${i}. [H01](plan.md#h01) | Reutilizar el caso. [S017](#s017) | Debe constar el día. | Recepción | Al cambiar el turno. | Ver el recibo. |`;
}
const source = [
  "## Intervenciones prioritarias del hotel",
  header,
  ...Array.from({ length: 50 }, (_, i) => exampleRow(i + 1)),
  "## Otro tema",
  exampleRow(1),
].join("\n");
function sourceFile(text: string) {
  const bytes = Buffer.from(text),
    sha = createHash("sha1")
      .update("blob " + bytes.length + "\0")
      .update(bytes)
      .digest("hex");
  return {
    type: "file",
    encoding: "base64",
    sha,
    content: bytes.toString("base64"),
    size: bytes.length,
  };
}
afterEach(() => vi.unstubAllGlobals());
describe("matriz de ejecución del Plan", () => {
  it("lee las 50 filas canónicas una sola vez, conserva los criterios y busca por código o texto", () => {
    const rows = parseInterventions(source)!;
    expect(rows).toHaveLength(50);
    expect(matchingInterventions(rows, "ip-7").map((r) => r.id)).toEqual(["IP07"]);
    expect(matchingInterventions(rows, "recepcion habitacion")).toHaveLength(50);
    expect(matchingInterventions(rows, "51")).toHaveLength(0);
    const draft = interventionHandoff(rows[49], "version-de-prueba");
    for (const field of [
      "IP50",
      "Debe constar el día.",
      "Ver el recibo.",
      "Recepción",
      "H01",
      "S017",
      "#ip50",
      "version-de-prueba",
    ])
      expect(draft).toContain(field);
    expect(draft).not.toContain("<a");
  });
  it("relaciona las 50 fichas con sus dos fuentes y conserva los frentes del catálogo oficial", () => {
    const doc = (file: string) => readFileSync(new URL("../../../docs/product/" + file, import.meta.url), "utf8");
    const catalog = doc("TORO_CATALOGO_DE_EJECUCION.md");
    const plan = doc("TORO_BRAIN_GENERAL_PLAN.md");
    const rows = parseInterventions(catalog)!;
    expect(rows).toHaveLength(50);
    expect(new Set(rows.map(row => row.area)).size).toBe(10);
    expect(matchingInterventions(rows, "tesoreria compras").filter(row => row.area === "Tesorería y compras")).toHaveLength(5);
    for (const row of rows) {
      expect(row.area).toBeTruthy();
      for (const field of [row.improvement, row.simplification]) {
        const ref = interventionReference(field)!;
        const target = ref.code.startsWith("H") ? plan : catalog;
        expect(target).toContain('name="' + ref.href.split("#")[1] + '"');
      }
    }
    expect(interventionReference("Un destino sin referencia")).toBeNull();
    expect(interventionReference("S017?target=otro")).toBeNull();
  });
  it.each([
    source.replace(exampleRow(47), ""),
    source.replace(exampleRow(50), exampleRow(49)),
    source.replace('name="ip50"', 'name="ip42"'),
    source.replaceAll("Cuándo aplicarlo", "Momento nuevo"),
    source.replace(
      exampleRow(26),
      "\n" +
        header.replace("Responsable | Cuándo aplicarlo", "Cuándo aplicarlo | Responsable") +
        "\n" +
        exampleRow(26),
    ),
  ])("rechaza una matriz incompleta o incompatible", (input) =>
    expect(parseInterventions(input)).toBeNull(),
  );
  it("acepta exclusivamente el documento público íntegro y devuelve la versión cotejada", async () => {
    const file = sourceFile(source);
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(Response.json(file))
      .mockResolvedValueOnce(Response.json({ ...file, sha: "a".repeat(40) }))
      .mockResolvedValueOnce(new Response("", { status: 429 }))
      .mockRejectedValueOnce(new Error("sin red"));
    vi.stubGlobal("fetch", fetcher);
    expect(await readPlanInterventions()).toMatchObject({ revision: file.sha, rows: expect.any(Array) });
    expect(fetcher.mock.calls[0][0]).toBe(
      "https://api.github.com/repos/Dramcatcherst/Toro-OS/contents/docs/product/TORO_CATALOGO_DE_EJECUCION.md?ref=main",
    );
    expect(fetcher.mock.calls[0][1]).toMatchObject({ credentials: "omit" });
    for (let i = 0; i < 3; i++) expect(await readPlanInterventions()).toBeNull();
  });
});
