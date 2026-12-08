import "server-only";
import { createHash } from "node:crypto";
import { readBoundedText } from "@/lib/server/bounded-text";
import { parseInterventions, type InterventionCatalog } from "./plan-interventions";

const source =
  "https://api.github.com/repos/Dramcatcherst/Toro-OS/contents/docs/product/TORO_CATALOGO_DE_EJECUCION.md?ref=main";

export async function readPlanInterventions(): Promise<InterventionCatalog | null> {
  const signal = AbortSignal.timeout(4000);
  try {
    const response = await fetch(source, {
      headers: { Accept: "application/vnd.github+json" },
      credentials: "omit",
      referrerPolicy: "no-referrer",
      next: { revalidate: 300 },
      signal,
    });
    if (!response.ok) return null;
    const file = JSON.parse(await readBoundedText(response.body, 1024 * 1024, signal));
    if (
      file?.type !== "file" ||
      file.encoding !== "base64" ||
      typeof file.content !== "string" ||
      typeof file.sha !== "string" ||
      !/^[a-f0-9]{40}$/.test(file.sha)
    )
      return null;
    const bytes = Buffer.from(file.content, "base64");
    const blob = createHash("sha1")
      .update("blob " + bytes.length + "\0")
      .update(bytes)
      .digest("hex");
    if (bytes.length !== file.size || blob !== file.sha) return null;
    const rows = parseInterventions(bytes.toString("utf8"));
    return rows ? { revision: blob, rows } : null;
  } catch {
    return null;
  }
}
