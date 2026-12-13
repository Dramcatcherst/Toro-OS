import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { appendFile, mkdtemp } from "node:fs/promises";
import { join } from "node:path";
import { fixtureStorage, scope } from "./alegra-custody.ts";
import {
  materializeAlegraDocumentCustody,
  prepareAlegraDocumentCustody,
  restoreAlegraDocumentCustody,
} from "../../src/features/finance/alegra-document-custody.ts";

const [operation, workingDirectory] = process.argv.slice(2);
assert(workingDirectory, "A temporary working directory is required");
const archive = fixtureStorage(join(workingDirectory, "toro-custody-fixture"), "fixture-artifact");
const started = Date.now();

function evidence(manifest) {
  const entries = manifest.assets.map(({ role, mime, sha256, sizeBytes, sourceRefs, parentSha256 }) =>
    ({ role, mime, sha256, sizeBytes, sourceRefs, parentSha256 }));
  return {
    files: entries.length,
    bytes: entries.reduce((sum, entry) => sum + entry.sizeBytes, 0),
    lineageSha256: createHash("sha256").update(JSON.stringify(entries)).digest("hex"),
  };
}

if (operation === "capture") {
  const { assets, preview } = await import("./alegra-custody.ts");
  const plan = prepareAlegraDocumentCustody({ scope, documentKey: "fixture-document", assets: [...assets, preview] });
  const manifest = await materializeAlegraDocumentCustody(plan, scope, archive);
  const checkpoint = {
    documentKey: manifest.documentKey,
    manifestReceipt: manifest.manifestReceipt,
    evidence: evidence(manifest),
    capturedAt: new Date().toISOString(),
  };
  const encoded = JSON.stringify(checkpoint);
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `checkpoint=${encoded}\n`);
  console.log(encoded);
} else if (operation === "restore") {
  const checkpoint = JSON.parse(process.env.SYNTHETIC_RECOVERY_POINT);
  const recoveredDirectory = await mkdtemp(join(workingDirectory, "restored-fixture-"));
  const target = fixtureStorage(recoveredDirectory, "fixture-restore-target");
  const result = await restoreAlegraDocumentCustody(checkpoint, scope, archive, target);
  assert.equal(result.state, "RESTORE_TESTED");
  const observed = evidence(result);
  assert.deepEqual(observed, checkpoint.evidence);

  const missingObject = result.assets.find(asset => asset.role === "original_xml").path;
  const incompleteArchive = {
    ...archive,
    read(path) {
      if (path === missingObject) throw new Error("fixture XML absent");
      return archive.read(path);
    },
  };
  let writes = 0;
  const untouchedTarget = { ...target, async putImmutable() { writes++; throw new Error("unexpected write"); } };
  await assert.rejects(restoreAlegraDocumentCustody(checkpoint, scope, incompleteArchive, untouchedTarget), /fixture XML absent/);
  assert.equal(writes, 0);

  const outcome = {
    state: result.state, fixtureOnly: true, ...observed, absentXmlRejectedBeforeWrites: true,
    restoreMilliseconds: Date.now() - started,
    captureToReadbackMilliseconds: Date.now() - Date.parse(checkpoint.capturedAt),
  };
  console.log(JSON.stringify(outcome));
  if (process.env.GITHUB_STEP_SUMMARY) {
    await appendFile(process.env.GITHUB_STEP_SUMMARY,
      `### Recuperación de documentos sintéticos\n\n${observed.files} archivos, ${observed.bytes} bytes. ` +
      `La huella de los contenidos y su procedencia coincide. El control que omitió el XML produjo cero escrituras.\n\n` +
      `Huellas y tiempos de esta prueba: \`${JSON.stringify(outcome)}\`.\n`);
  }
} else {
  throw new Error("Expected capture or restore");
}
