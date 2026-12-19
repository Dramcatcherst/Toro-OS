import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { AlegraCustodyStorage } from "../../src/features/finance/alegra-document-custody";

export const scope = { tenantId: "fixture-tenant", orgId: "fixture-org", legalEntityKey: "fixture-entity", propertyId: "fixture-property" };
export function fixturePdf() {
  const stream = "BT /F1 12 Tf 10 20 Td (Fixture only) Tj ET";
  const objects = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Count 1 /Kids [3 0 R] >>", "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 100 60] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>", `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"];
  let text = "%PDF-1.4\n";
  const offsets = [0];
  for (let n = 0; n < objects.length; n++) { offsets.push(Buffer.byteLength(text)); text += `${n + 1} 0 obj\n${objects[n]}\nendobj\n`; }
  const xref = Buffer.byteLength(text);
  text += `xref\n0 6\n0000000000 65535 f \n${offsets.slice(1).map(n => `${String(n).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(text);
}
export const assets = [
  { role: "source_snapshot" as const, mime: "application/json", bytes: Buffer.from('{"id":"fixture-1"}'), sourceRef: "fixture:json" },
  { role: "native_pdf" as const, mime: "application/pdf", bytes: fixturePdf(), sourceRef: "fixture:pdf" },
  { role: "original_xml" as const, mime: "application/xml", bytes: Buffer.from('<?xml version="1.0"?><Factura><Numero>fixture-1</Numero></Factura>'), sourceRef: "fixture:xml" },
  { role: "original_photo" as const, mime: "image/png", bytes: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j1xkAAAAASUVORK5CYII=", "base64"), sourceRef: "fixture:photo" },
];
export const preview = {
  ...assets[3], role: "derived_preview" as const, sourceRef: "fixture:preview",
  parentSha256: createHash("sha256").update(assets[2].bytes).digest("hex"),
};

export function fixtureStorage(root: string, locationKey: string): AlegraCustodyStorage {
  return {
    locationKey, mode: "simulation",
    async putImmutable(path, bytes) {
      const destination = join(root, path);
      await mkdir(join(destination, ".."), { recursive: true });
      try { await writeFile(destination, bytes, { flag: "wx" }); }
      catch (error) { if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error; }
      return { ref: path, revision: "fixture-immutable" };
    },
    async read(ref) { return new Uint8Array(await readFile(join(root, ref))); },
  };
}
