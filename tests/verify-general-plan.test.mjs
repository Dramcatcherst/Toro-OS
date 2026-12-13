import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const cli = fileURLToPath(new URL("../scripts/verify-general-plan.mjs", import.meta.url));
const url = "https://github.com/Dramcatcherst/Toro-OS.git";
const name = "docs/product/TORO_BRAIN_GENERAL_PLAN.md";
const content = "# TORO — Plan General\n\nUna sola fuente.\n";

function fixture(t) {
  const temporary = mkdtempSync(path.join(tmpdir(), "toro-plan-test-"));
  t.after(() => rmSync(temporary, { recursive: true, force: true }));
  const source = path.join(temporary, "source");
  const copy = path.join(temporary, "checkout");
  const config = path.join(temporary, "gitconfig");
  const env = { ...process.env, GIT_CONFIG_GLOBAL: config, GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_COUNT: "0", GIT_ALLOW_PROTOCOL: "file" };
  function git(cwd, ...args) {
    const r = spawnSync("git", args, { cwd, env, encoding: "utf8" });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout.trim();
  }
  mkdirSync(path.join(source, "docs/product"), { recursive: true });
  writeFileSync(config, "[user]\n\tname = Test\n\temail = test@localhost\n[core]\n\tautocrlf = false\n");
  git(source, "init", "-b", "main");
  git(source, "config", "--global", "url." + pathToFileURL(source).href + ".insteadOf", url);
  writeFileSync(path.join(source, "toro-context.yaml"), "general_plan_governance:\n  canonical_general_plan: " + name + "\n");
  writeFileSync(path.join(source, name), content);
  git(source, "add", ".");
  git(source, "commit", "-m", "Plan");
  git(temporary, "clone", "--no-local", source, copy);
  const run = (...args) => {
    const started = Date.now();
    const r = spawnSync(process.execPath, [cli, ...args], { cwd: copy, env, encoding: "utf8" });
    const finished = Date.now();
    const report = JSON.parse(r.stdout);
    const observed = Date.parse(report.observacion.inicio_utc);
    assert.ok(observed >= started && observed <= finished, "el comprobante debe fechar esta ejecución");
    assert.deepEqual(report.observacion, {
      inicio_utc: new Date(observed).toISOString(),
      plataforma_proceso: process.platform,
    });
    return { code: r.status, report };
  };
  return { temporary, source, copy, git, run };
}

test("compara el plan en otra rama y diferencia revisión Git, bytes locales y CRLF", t => {
  const { copy, git, run } = fixture(t);
  git(copy, "switch", "-c", "edicion");
  git(copy, "commit", "--allow-empty", "-m", "Otra rama con el mismo plan");
  const clean = run();
  assert.equal(clean.code, 0);
  const c = clean.report.comparacion;
  assert.equal(c.estado, "COINCIDE");
  assert.equal(c.rama_local, "edicion");
  assert.notEqual(c.head_local, c.main);
  assert.equal(c.blob_plan_head_local, c.blob_plan_main);
  const file = path.join(copy, name);
  writeFileSync(file, content.replaceAll("\n", "\r\n"));
  const native = run();
  assert.equal(native.code, 0);
  assert.equal(native.report.comparacion.estado, "SOLO_FIN_DE_LINEA");
  assert.notEqual(native.report.comparacion.archivo_local.sha256, c.archivo_main.sha256);
  writeFileSync(file, content + "Cambio privado\n");
  const changed = run();
  assert.equal(changed.code, 1);
  assert.equal(changed.report.comparacion.estado, "DIFERENTE");
  assert.equal(readFileSync(file, "utf8"), content + "Cambio privado\n");
  assert.ok(!JSON.stringify(changed.report).includes("Cambio privado"));
});

test("consulta main avanzado en almacenamiento temporal sin mover refs, checkout ni índice", t => {
  const { source, copy, git, run } = fixture(t);
  const head = git(copy, "rev-parse", "HEAD");
  const refs = git(copy, "show-ref");
  writeFileSync(path.join(source, name), content + "Versión más reciente.\n");
  git(source, "commit", "-am", "Nuevo plan");
  const missing = git(source, "rev-parse", "HEAD");
  const { code, report } = run();
  assert.equal(code, 1);
  assert.equal(report.comparacion.main, missing);
  assert.equal(report.comparacion.blob_plan_main, git(source, "rev-parse", "HEAD:" + name));
  assert.equal(git(copy, "show-ref"), refs);
  assert.equal(git(copy, "rev-parse", "HEAD"), head);
  assert.equal(git(copy, "status", "--porcelain"), "");
  assert.notEqual(spawnSync("git", ["cat-file", "-e", missing], { cwd: copy }).status, 0);
});

test("sin acceso remoto no acepta origin/main en caché y permite validar el árbol desconectado", t => {
  const { git, source, copy, run } = fixture(t);
  git(copy, "config", "--global", "--unset-all", "url." + pathToFileURL(source).href + ".insteadOf");
  const online = run();
  assert.equal(online.code, 2);
  assert.equal(online.report.comparacion.estado, "SIN_ACCESO_A_MAIN");
  assert.equal(online.report.comparacion.main, undefined);
  writeFileSync(path.join(copy, name), content + "Edición legítima.\n");
  const offline = run("--check-tree");
  assert.equal(offline.code, 0);
  assert.equal(offline.report.arbol.estado, "UNICO_EN_DOCUMENTOS_TRACKED");
});

test("comprueba contrato y títulos, detecta copia exacta renombrada y documento exportado", t => {
  const { copy, git, run } = fixture(t);
  writeFileSync(path.join(copy, "resumen.md"), content);
  writeFileSync(path.join(copy, "dirección.md"), "# Plan General de TORO\nOtro texto\n");
  writeFileSync(path.join(copy, "TORO Plan General v7.pdf"), "exportado");
  writeFileSync(path.join(copy, "TORO Plan General informe.md"), "# Auditoría de TORO — Plan General\n");
  writeFileSync(path.join(copy, "alcance.md"), "# Revisión del Plan General de TORO\n");
  git(copy, "add", ".");
  const duplicate = run("--check-tree");
  assert.equal(duplicate.code, 1);
  assert.deepEqual(duplicate.report.arbol.conflictos.map(c => c.ruta).sort(), ["TORO Plan General v7.pdf", "dirección.md", "resumen.md"]);
  writeFileSync(path.join(copy, "toro-context.yaml"), "general_plan_governance:\n  canonical_general_plan: ../externo.md\n");
  assert.equal(run("--check-tree").code, 2);
});

test("detecta bytes idénticos en un TXT con nombre ajeno al plan", t => {
  const { copy, git, run } = fixture(t);
  writeFileSync(path.join(copy, "docs/respaldo.txt"), content);
  git(copy, "add", "docs/respaldo.txt");
  const result = run("--check-tree");
  assert.equal(result.code, 1);
  assert.deepEqual(result.report.arbol.conflictos, [{ ruta: "docs/respaldo.txt", motivo: "copia exacta" }]);
});

test("rechaza dos bloques raíz de gobernanza incluso si el primero apunta al archivo válido", t => {
  const { copy, run } = fixture(t);
  const file = path.join(copy, "toro-context.yaml");
  const before = readFileSync(file, "utf8");
  writeFileSync(file, before + "other:\n  general_plan_governance: contexto subordinado\n");
  assert.equal(run("--check-tree").code, 0);
  for (const key of ["general_plan_governance", '"general_plan_governance"']) {
    writeFileSync(file, before + key + ": # definición duplicada\n  canonical_general_plan: docs/product/otro.md\n");
    const result = run("--check-tree");
    assert.equal(result.code, 2);
    assert.match(result.report.verificacion.motivo, /único bloque raíz/);
  }
});

test("el inventario acepta varias raíces, acota cobertura y no sigue enlaces", t => {
  const { temporary, run } = fixture(t);
  const scan = path.join(temporary, "local");
  const hidden = path.join(temporary, "externo");
  mkdirSync(scan);
  mkdirSync(hidden);
  writeFileSync(path.join(hidden, "TORO_PLAN_GENERAL.docx"), "privado");
  const candidate = path.join(scan, "Plan General TORO copia.docx");
  writeFileSync(candidate, "privado");
  writeFileSync(path.join(scan, "otro.txt"), "privado");
  symlinkSync(hidden, path.join(scan, "enlace"), process.platform === "win32" ? "junction" : "dir");
  const { code, report } = run("--check-tree", "--scan", scan, "--scan", path.join(scan, "falta"));
  assert.equal(code, 2);
  const [ok, absent] = report.inventarios;
  assert.deepEqual(ok.candidatos, [candidate]);
  assert.equal(ok.enlaces_o_reparse_omitidos, 1);
  assert.equal(ok.archivos, 2);
  assert.equal(absent.errores.length, 1);
  assert.ok(!JSON.stringify(report).includes("privado"));
});

const catalog = "docs/product/TORO_CATALOGO_DE_EJECUCION.md";
const prompt = "docs/product/TORO_VERSION_FINAL_SUPERPROMPT_V1.md";

test("coteja los tres documentos de trabajo en un corte incluso si solo cambia el catálogo", t => {
  const { copy, source, git, run } = fixture(t);
  writeFileSync(path.join(source, catalog), "Catálogo vigente\n");
  writeFileSync(path.join(source, prompt), "Guía vigente\n");
  git(source, "add", ".");
  git(source, "commit", "-m", "Publicar documentos de apoyo");
  const head = git(source, "rev-parse", "HEAD");
  const refs = git(copy, "show-ref");
  const missing = run("--documentos");
  assert.equal(missing.code, 1);
  assert.equal(missing.report.comparacion.main, head);
  assert.equal(missing.report.comparacion.estado, "COINCIDE");
  assert.deepEqual(missing.report.comparacion.documentos_de_apoyo.map(d => d.estado), ["AUSENTE_LOCAL", "AUSENTE_LOCAL"]);
  writeFileSync(path.join(copy, catalog), "Catálogo vigente\n");
  writeFileSync(path.join(copy, prompt), "Guía vigente\r\n");
  const matched = run("--documentos");
  assert.equal(matched.code, 0);
  const [matchingCatalog, matchingPrompt] = matched.report.comparacion.documentos_de_apoyo;
  assert.equal(matchingCatalog.blob_main, git(source, "rev-parse", head + ":" + catalog));
  assert.deepEqual(matchingCatalog.archivo_main, matchingCatalog.archivo_local);
  assert.equal(matchingPrompt.estado, "SOLO_FIN_DE_LINEA");
  writeFileSync(path.join(copy, catalog), "Edición privada fuera de Git\n");
  const changed = run("--documentos");
  assert.equal(changed.code, 1);
  assert.equal(changed.report.comparacion.documentos_de_apoyo[0].estado, "DIFERENTE");
  assert.ok(!JSON.stringify(changed.report).includes("Edición privada"));
  assert.equal(readFileSync(path.join(copy, catalog), "utf8"), "Edición privada fuera de Git\n");
  assert.equal(git(copy, "show-ref"), refs);
  assert.equal(run().code, 0);
});

test("un catálogo ausente en main o un modo incompatible dejan el cotejo incompleto", t => {
  const { run } = fixture(t);
  const result = run("--documentos");
  assert.equal(result.code, 2);
  assert.deepEqual(result.report.comparacion.documentos_de_apoyo.map(d => d.estado), ["AUSENTE_EN_MAIN", "AUSENTE_EN_MAIN"]);
  assert.equal(run("--documentos", "--check-tree").code, 2);
  assert.equal(run("--documentos", "--candidata", "main").code, 2);
});

test("un enlace en lugar de un documento local solo permite informar lectura incompleta", { skip: process.platform === "win32" }, t => {
  const { source, copy, temporary, git, run } = fixture(t);
  writeFileSync(path.join(source, catalog), "Catálogo vigente\n");
  writeFileSync(path.join(source, prompt), "Guía vigente\n");
  git(source, "add", ".");
  git(source, "commit", "-m", "Publicar documentos de apoyo");
  const external = path.join(temporary, "privado.md");
  writeFileSync(external, "Guía vigente\n");
  symlinkSync(external, path.join(copy, prompt));
  const result = run("--documentos");
  assert.equal(result.code, 2);
  assert.deepEqual(result.report.comparacion.documentos_de_apoyo.map(d => d.estado), ["AUSENTE_LOCAL", "LECTURA_LOCAL_INCOMPLETA"]);
  assert.ok(!JSON.stringify(result.report).includes(external));
});

test("la rama publicada conserva el Plan pero carece del catálogo y tiene un superprompt antiguo", t => {
  const { source, copy, git, run } = fixture(t);
  writeFileSync(path.join(source, prompt), "Instrucción anterior\n");
  git(source, "add", prompt);
  git(source, "commit", "-m", "Prompt original");
  git(source, "branch", "turno");
  writeFileSync(path.join(source, catalog), "Catálogo publicado\n");
  writeFileSync(path.join(source, prompt), "Instrucción vigente\n");
  git(source, "add", ".");
  git(source, "commit", "-m", "Publicar dos documentos de ejecución");
  const main = git(source, "rev-parse", "HEAD");
  git(source, "switch", "turno");
  writeFileSync(path.join(source, name), content + "Entrega del turno\n");
  git(source, "commit", "-am", "Ampliar Plan en la candidata");
  const head = git(source, "rev-parse", "HEAD");
  const refs = git(copy, "show-ref");

  const { code, report } = run("--candidata", "turno");
  assert.equal(code, 1);
  assert.equal(report.candidata.main, main);
  assert.equal(report.candidata.head, head);
  assert.equal(report.candidata.base_incluida, false);
  assert.equal(report.candidata.estado, "REVISAR_CANDIDATA");
  const [plan, catalogo, superprompt] = report.candidata.documentos;
  assert.equal(plan.estado, "SOLO_ADICIONES");
  assert.deepEqual([plan.agregadas, plan.retiradas], [1, 0]);
  assert.equal(catalogo.estado, "AUSENTE");
  assert.equal(catalogo.blob_candidata, null);
  assert.equal(superprompt.estado, "CAMBIADO");
  assert.notEqual(superprompt.blob_main, superprompt.blob_candidata);

  git(source, "merge", "main", "--no-edit");
  const updated = run("--candidata", "turno");
  assert.equal(updated.code, 0);
  assert.equal(updated.report.candidata.estado, "BASE_INCLUIDA_CON_ADICIONES_AL_PLAN");
  assert.equal(updated.report.candidata.base_incluida, true);
  assert.deepEqual(updated.report.candidata.documentos.map(d => d.estado), ["SOLO_ADICIONES", "IDENTICO", "IDENTICO"]);
  assert.equal(run("--candidata", "main").report.candidata.estado, "BASE_Y_DOCUMENTOS_VIGENTES");
  assert.equal(git(copy, "show-ref"), refs);
  assert.equal(git(copy, "status", "--porcelain"), "");
});

test("una rama sin publicar o sin los documentos de autoridad no declara vigencia", t => {
  const { run } = fixture(t);
  const missing = run("--candidata", "sin-publicar");
  assert.equal(missing.code, 2);
  assert.equal(missing.report.candidata.estado, "REFERENCIA_NO_DISPONIBLE");
  const incomplete = run("--candidata", "main");
  assert.equal(incomplete.code, 2);
  assert.equal(incomplete.report.candidata.estado, "VERIFICACION_INCOMPLETA");
});
