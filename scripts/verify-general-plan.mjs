import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { lstatSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";

const repository = "https://github.com/Dramcatcherst/Toro-OS.git";
const contract = "toro-context.yaml";
const options = { candidata: { type: "string" }, documentos: { type: "boolean" }, "check-tree": { type: "boolean" }, scan: { type: "string", multiple: true }, help: { type: "boolean" } };
const docs = /\.(?:md|markdown|mdx|txt|pdf|docx?|odt|rtf|html?|pages)$/i;
const markdown = /\.(?:md|markdown|mdx)$/i;
const possibleName = /(?:plan[\W_]*general|general[\W_]*plan|toro[\W_]*(?:(?:os|brain)[\W_]*)?master[\W_]*plan|master[\W_]*plan[\W_]*(?:de[\W_]*)?toro)/i;
const genericTitle = /^(?:(?:toro(?: brain| os)? )?(?:general plan|plan general|master plan)|(?:general plan|plan general|master plan)(?: de)? toro(?: brain| os)?)(?: (?:v?\d.*|copia.*|copy.*|version.*|oficial|canonico))?$/;
const skippedDirectories = new Set([".git", "node_modules", ".next"]);
const gitEnv = { ...process.env, GIT_OPTIONAL_LOCKS: "0", GIT_TERMINAL_PROMPT: "0", GIT_NO_LAZY_FETCH: "1", GIT_NO_REPLACE_OBJECTS: "1", GCM_INTERACTIVE: "Never" };

function gitResult(cwd, ...args) {
  return spawnSync("git", args, { cwd, env: gitEnv, timeout: 45_000, maxBuffer: 32 * 1024 * 1024, windowsHide: true });
}

function git(cwd, ...args) {
  const result = gitResult(cwd, ...args);
  if (result.status !== 0 || result.error) throw new Error("Git no pudo completar " + args[0]);
  return result.stdout;
}

function governance(bytes) {
  const lines = bytes.toString("utf8").replace(/^\uFEFF/, "").split(/\r?\n/);
  const rootKey = /^(?:general_plan_governance|"general_plan_governance"|'general_plan_governance')[ \t]*:/;
  const headers = lines.map((line, i) => rootKey.test(line) ? i : -1).filter(i => i !== -1);
  if (headers.length !== 1 || !/:[ \t]*(?:#.*)?$/.test(lines[headers[0]])) {
    throw new Error("Se requiere un único bloque raíz general_plan_governance");
  }
  const body = [];
  for (const line of lines.slice(headers[0] + 1)) {
    if (/^[^\s#]/.test(line)) break;
    body.push(line);
  }
  const block = body.join("\n");
  const entries = [...block.matchAll(/^  canonical_general_plan:\s*["']?([^\s"'#]+)["']?\s*(?:#.*)?$/gm)];
  const name = entries[0]?.[1] || "";
  if (entries.length !== 1 || !/^docs\/(?:[\w.-]+\/)*[\w.-]+\.md$/i.test(name) || name.split("/").some(seg => seg === ".." || seg === ".")) {
    throw new Error("Falta una única ruta Markdown válida en general_plan_governance.canonical_general_plan");
  }
  const declaredTitle = block.match(/^  canonical_name:[ \t]*["']?([^"'\r\n#]+?)["']?[ \t]*$/m)?.[1];
  return { name, declaredTitle: declaredTitle ? normalize(declaredTitle) : "" };
}

// Check every ancestor before descending, including a scan root reached through a link.
function checkPath(file) {
  const parent = path.dirname(file);
  if (parent !== file) checkPath(parent);
  const stat = lstatSync(file);
  if (stat.isSymbolicLink()) throw new Error("Enlace omitido");
  return stat;
}

function readRegular(root, name) {
  const file = path.join(root, name);
  if (!checkPath(file).isFile()) throw new Error("Archivo regular requerido");
  return readFileSync(file);
}

function normalize(value) {
  return value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function title(bytes) {
  const heading = bytes.toString("utf8").replace(/^\uFEFF/, "").match(/^#\s+([^\r\n]+)$/m)?.[1] || "";
  return normalize(heading);
}

function tree(root) {
  const { name: canonical, declaredTitle } = governance(readRegular(root, contract));
  const files = git(root, "ls-files", "-z").toString("utf8").split("\0").filter(Boolean);
  if (!files.includes(canonical)) throw new Error("El plan declarado no está bajo control de Git");
  const plan = readRegular(root, canonical);
  const heading = title(plan);
  if (!heading || (heading !== declaredTitle && !genericTitle.test(heading))) throw new Error("El título principal del archivo declarado no identifica el Plan General");
  const conflicts = [];
  let checked = 0;
  for (const name of files.filter(f => docs.test(f))) {
    checked++;
    if (name === canonical) continue;
    const fileTitle = normalize(path.parse(name).name).replace(/^(?:copy of|copia de) /, "");
    if (fileTitle === declaredTitle || (/\btoro\b/.test(fileTitle) && genericTitle.test(fileTitle))) {
      conflicts.push({ ruta: name, motivo: "nombre de Plan General TORO" });
      continue;
    }
    const file = path.join(root, name);
    const stat = checkPath(file);
    if (!stat.isFile()) throw new Error("Archivo regular requerido");
    const isMarkdown = markdown.test(name);
    // An exact copy has the same length. Skip arbitrary large office/PDF exports.
    if (!isMarkdown && stat.size !== plan.length) continue;
    const bytes = readFileSync(file);
    if (bytes.equals(plan)) {
      conflicts.push({ ruta: name, motivo: "copia exacta" });
    } else if (isMarkdown) {
      const otherTitle = title(bytes);
      if (otherTitle === heading || (otherTitle && otherTitle === declaredTitle) || genericTitle.test(otherTitle)) {
        conflicts.push({ ruta: name, motivo: "título de plan general" });
      }
    }
  }
  return { estado: conflicts.length ? "CONFLICTO" : "UNICO_EN_DOCUMENTOS_TRACKED", canon: canonical, documentos_tracked: checked, conflictos: conflicts };
}

function blob(cwd, commit, name) {
  const id = git(cwd, "rev-parse", "--verify", commit + ":" + name).toString().trim();
  return { id, bytes: git(cwd, "cat-file", "blob", id) };
}

function readOfficialPlan(store, commit, includeCompanions) {
  const name = governance(blob(store, commit, contract).bytes).name;
  const official = { name, ...blob(store, commit, name) };
  if (includeCompanions) {
    official.companions = companionDocs.map(([uso, ruta]) => {
      const entry = treeFile(store, commit, ruta);
      const bytes = entry.blob ? git(store, "cat-file", "blob", entry.blob) : null;
      return { uso, ruta, entry, bytes };
    });
  }
  return official;
}

function remotePlan(localRoot, commit, includeCompanions) {
  let store = localRoot;
  let temporary;
  try {
    try {
      git(store, "cat-file", "-e", commit + "^{commit}");
      return readOfficialPlan(store, commit, includeCompanions);
    } catch {
      temporary = mkdtempSync(path.join(tmpdir(), "toro-plan-"));
      store = temporary;
      git(store, "init", "--bare", "--quiet");
      git(store, "fetch", "--no-tags", "--depth=1", repository, commit);
      return readOfficialPlan(store, commit, includeCompanions);
    }
  } finally {
    if (temporary) rmSync(temporary, { recursive: true, force: true });
  }
}

function details(bytes) {
  return { bytes: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex") };
}

function compareBytes(local, official) {
  if (local.equals(official)) return "COINCIDE";
  const localText = local.toString("utf8");
  const officialText = official.toString("utf8");
  if (Buffer.from(localText).equals(local) && Buffer.from(officialText).equals(official) &&
      localText.replaceAll("\r\n", "\n") === officialText.replaceAll("\r\n", "\n")) return "SOLO_FIN_DE_LINEA";
  return "DIFERENTE";
}

function compareCompanion(root, { uso, ruta, entry, bytes }) {
  const result = { uso, ruta, blob_main: entry.blob, archivo_main: bytes && details(bytes), archivo_local: null };
  if (!bytes) return { ...result, estado: entry.tipo === "ausente" ? "AUSENTE_EN_MAIN" : "NO_REGULAR_EN_MAIN" };
  try {
    const local = readRegular(root, ruta);
    return { ...result, archivo_local: details(local), estado: compareBytes(local, bytes) };
  } catch (error) {
    return { ...result, estado: error.code === "ENOENT" ? "AUSENTE_LOCAL" : "LECTURA_LOCAL_INCOMPLETA" };
  }
}

function compare(root, includeCompanions) {
  const result = { estado: "DESCONOCIDO", repositorio: repository, rama_remota: "main" };
  const localName = governance(readRegular(root, contract)).name;
  result.ruta_local = localName;
  result.head_local = git(root, "rev-parse", "--verify", "HEAD").toString().trim();
  try { result.rama_local = git(root, "symbolic-ref", "--short", "HEAD").toString().trim(); }
  catch { result.rama_local = "HEAD separado"; }
  try { result.blob_plan_head_local = blob(root, result.head_local, localName).id; }
  catch { result.blob_plan_head_local = null; }
  let local;
  try {
    local = readRegular(root, localName);
    result.archivo_local = details(local);
  } catch { result.archivo_local = null; }
  try {
    const ref = git(root, "ls-remote", "--exit-code", repository, "refs/heads/main").toString().trim();
    if (!/^(?:[a-f0-9]{40}|[a-f0-9]{64})\s+refs\/heads\/main$/.test(ref)) throw new Error();
    result.main = ref.split(/\s+/)[0];
  } catch {
    result.estado = "SIN_ACCESO_A_MAIN";
    return result;
  }
  try {
    const official = remotePlan(root, result.main, includeCompanions);
    result.ruta_main = official.name;
    result.blob_plan_main = official.id;
    result.archivo_main = details(official.bytes);
    if (local && localName === official.name) {
      result.estado = compareBytes(local, official.bytes);
    } else if (local) result.estado = "RUTA_DIFERENTE";
    if (includeCompanions) result.documentos_de_apoyo = official.companions.map(doc => compareCompanion(root, doc));
  } catch { result.motivo = "No se pudo verificar el objeto del commit remoto o su contrato"; }
  return result;
}

const companionDocs = [
  ["catalogo", "docs/product/TORO_CATALOGO_DE_EJECUCION.md"],
  ["superprompt", "docs/product/TORO_VERSION_FINAL_SUPERPROMPT_V1.md"],
];

// Document status concerns the committed trees. Untracked edits in the caller's PC are a separate check.
function treeFile(cwd, sha, name) {
  const entry = git(cwd, "ls-tree", "-z", sha, "--", name).toString("utf8");
  if (!entry) return { tipo: "ausente", blob: null };
  const [mode, type, id] = entry.split("\t", 1)[0].split(" ");
  if (type !== "blob" || !["100644", "100755"].includes(mode)) return { tipo: "no_regular", blob: null };
  return { tipo: "regular", blob: id };
}

function branchDocuments(cwd, base, head) {
  const plan = governance(blob(cwd, base, contract).bytes).name;
  const candidateContract = treeFile(cwd, head, contract);
  const candidatePlan = candidateContract.blob ? governance(blob(cwd, head, contract).bytes).name : null;
  const ancestor = gitResult(cwd, "merge-base", "--is-ancestor", base, head);
  if (ancestor.error || ![0, 1].includes(ancestor.status)) throw new Error("No se pudo comprobar la ascendencia");
  const documentos = [["plan", plan], ...companionDocs].map(([uso, ruta]) => {
    const principal = treeFile(cwd, base, ruta);
    if (!principal.blob) throw new Error("Documento rector sin archivo regular en main: " + ruta);
    const candidate = treeFile(cwd, head, ruta);
    const item = { uso, ruta, blob_main: principal.blob, blob_candidata: candidate.blob };
    if (!candidate.blob) return { ...item, estado: candidate.tipo === "ausente" ? "AUSENTE" : "NO_REGULAR" };
    if (principal.blob === candidate.blob) return { ...item, estado: "IDENTICO" };
    const diff = git(cwd, "diff", "--no-ext-diff", "--no-textconv", "--no-renames", "--numstat", base, head, "--", ruta).toString("utf8");
    const match = /^(\d+)\t(\d+)\t/.exec(diff);
    if (!match) return { ...item, estado: "CAMBIADO" };
    const agregadas = Number(match[1]);
    const retiradas = Number(match[2]);
    return { ...item, estado: retiradas === 0 && agregadas > 0 ? "SOLO_ADICIONES" : "CAMBIADO", agregadas, retiradas };
  });
  const base_incluida = ancestor.status === 0;
  const identicos = documentos.every(d => d.estado === "IDENTICO");
  const conservaDocumentos = documentos.every(d => d.estado === "IDENTICO" || (d.uso === "plan" && d.estado === "SOLO_ADICIONES"));
  let estado = "REVISAR_CANDIDATA";
  if (base_incluida && candidatePlan === plan && conservaDocumentos) {
    estado = identicos ? "BASE_Y_DOCUMENTOS_VIGENTES" : "BASE_INCLUIDA_CON_ADICIONES_AL_PLAN";
  }
  return { estado, base_incluida, ruta_declarada_candidata: candidatePlan, documentos };
}

function compareBranch(root, branch) {
  const candidateRef = "refs/heads/" + branch;
  git(root, "check-ref-format", candidateRef);
  const advertised = git(root, "ls-remote", "--exit-code", repository, "refs/heads/main", candidateRef).toString("utf8").trim();
  const refs = new Map();
  for (const line of advertised.split(/\r?\n/)) {
    const [sha, ref] = line.split("\t");
    refs.set(ref, sha);
  }
  const main = refs.get("refs/heads/main");
  const head = refs.get(candidateRef);
  const result = { repositorio: repository, rama_candidata: branch, main, head };
  if (!main || !head) return { ...result, estado: "REFERENCIA_NO_DISPONIBLE" };
  // Reuse complete local history when possible. Fetch pinned SHAs only into disposable storage.
  if (git(root, "rev-parse", "--is-shallow-repository").toString().trim() === "false") {
    try { return { ...result, ...branchDocuments(root, main, head) }; }
    catch { /* A partial checkout may be missing commits, trees or blobs. */ }
  }
  const temporary = mkdtempSync(path.join(tmpdir(), "toro-rama-"));
  try {
    git(temporary, "init", "--bare", "--quiet");
    git(temporary, "fetch", "--no-tags", repository, ...new Set([main, head]));
    return { ...result, ...branchDocuments(temporary, main, head) };
  } catch (error) {
    return { ...result, estado: "VERIFICACION_INCOMPLETA", motivo: error.message };
  } finally { rmSync(temporary, { recursive: true, force: true }); }
}

// Windows exposes additional reparse tags (including cloud placeholders) that Node's
// isSymbolicLink() does not distinguish. Read attributes before entering any directory.
function windowsScan(root) {
  const script = `
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
$root = $env:TORO_PLAN_SCAN_ROOT
$stats = [ordered]@{ raiz=$root; directorios=0; archivos=0; enlaces_o_reparse_omitidos=0; directorios_excluidos=0; candidatos=@(); errores=@() }
$pending = [Collections.Generic.Stack[string]]::new()
try {
  for ($p=$root; $null -ne $p; $p=[IO.Path]::GetDirectoryName($p)) {
    if (([IO.File]::GetAttributes($p) -band [IO.FileAttributes]::ReparsePoint) -ne 0) { throw 'Reparse point' }
  }
  $pending.Push($root)
} catch { $stats.errores += $root }
while ($pending.Count -gt 0) {
  $dir=$pending.Pop()
  try {
    $items=[IO.Directory]::GetFileSystemEntries($dir)
    $stats.directorios++
    foreach ($item in $items) {
      try {
        $attr=[IO.File]::GetAttributes($item)
        $name=[IO.Path]::GetFileName($item)
        if (($attr -band [IO.FileAttributes]::ReparsePoint) -ne 0) { $stats.enlaces_o_reparse_omitidos++; continue }
        if (($attr -band [IO.FileAttributes]::Directory) -ne 0) {
          if ($name -in @('.git','node_modules','.next')) { $stats.directorios_excluidos++ }
          else { $pending.Push($item) }
        } else {
          $stats.archivos++
          if ($name -match $env:TORO_PLAN_SCAN_EXT -and $name -match $env:TORO_PLAN_SCAN_NAME) { $stats.candidatos += $item }
        }
      } catch { $stats.errores += $item }
    }
  } catch { $stats.errores += $dir }
}
$stats | ConvertTo-Json -Compress
`;
  const result = spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], {
    windowsHide: true, encoding: "utf8", maxBuffer: 16 * 1024 * 1024,
    env: { ...process.env, TORO_PLAN_SCAN_ROOT: root, TORO_PLAN_SCAN_EXT: docs.source, TORO_PLAN_SCAN_NAME: possibleName.source },
  });
  if (result.status !== 0 || result.error) throw new Error("El inventario Windows de atributos reparse no estuvo disponible");
  return JSON.parse(result.stdout.trim());
}

function scan(directory) {
  const root = path.resolve(directory);
  if (process.platform === "win32") return windowsScan(root);
  const result = { raiz: root, directorios: 0, archivos: 0, enlaces_o_reparse_omitidos: 0, directorios_excluidos: 0, candidatos: [], errores: [] };
  const pending = [root];
  try { checkPath(root); } catch { result.errores.push(root); return result; }
  while (pending.length) {
    const current = pending.pop();
    try {
      const entries = readdirSync(current, { withFileTypes: true });
      result.directorios++;
      for (const entry of entries) {
        const full = path.join(current, entry.name);
        if (entry.isSymbolicLink()) result.enlaces_o_reparse_omitidos++;
        else if (entry.isDirectory()) {
          if (skippedDirectories.has(entry.name)) result.directorios_excluidos++;
          else pending.push(full);
        } else if (entry.isFile()) {
          result.archivos++;
          if (docs.test(entry.name) && possibleName.test(entry.name)) result.candidatos.push(full);
        }
      }
    } catch { result.errores.push(current); }
  }
  return result;
}

function main() {
  const { values } = parseArgs({ options });
  if (values.help) {
    console.log("npm run plan:verificar [-- --documentos] [--scan DIRECTORIO ...] | -- --check-tree | -- --candidata RAMA\n--documentos coteja también el catálogo y el superprompt locales con la misma revisión del Plan en GitHub.\n--candidata coteja la rama publicada con main y muestra ascendencia y cambios en los tres documentos de ejecución.\nCompara el plan de este checkout con main en GitHub. --check-tree valida los documentos tracked sin red. --scan inventaría candidatos solo por nombre en cada raíz indicada, excluyendo .git, node_modules, .next y enlaces. Códigos: 0 verificado (incluye solo CRLF/LF), 1 diferencia/conflicto, 2 verificación incompleta. Un candidato por nombre requiere revisión.");
    return;
  }
  const report = {
    observacion: { inicio_utc: new Date().toISOString(), plataforma_proceso: process.platform },
  };
  let code = 0;
  try {
    const root = git(process.cwd(), "rev-parse", "--show-toplevel").toString().trim();
    if (values.documentos && (values["check-tree"] || values.candidata !== undefined)) throw new Error("--documentos se usa con la comparación local de los documentos de trabajo");
    if (values.candidata !== undefined) {
      if (values["check-tree"] || values.scan) throw new Error("--candidata se usa como comprobación independiente");
      report.candidata = compareBranch(root, values.candidata);
      const state = report.candidata.estado;
      if (state === "REVISAR_CANDIDATA") code = 1;
      else if (!["BASE_Y_DOCUMENTOS_VIGENTES", "BASE_INCLUIDA_CON_ADICIONES_AL_PLAN"].includes(state)) code = 2;
    } else if (values["check-tree"]) {
      report.arbol = tree(root);
      if (report.arbol.conflictos.length) code = 1;
    } else {
      report.comparacion = compare(root, values.documentos);
      const states = [report.comparacion.estado, ...(report.comparacion.documentos_de_apoyo || []).map(doc => doc.estado)];
      for (const state of states) {
        if (["COINCIDE", "SOLO_FIN_DE_LINEA"].includes(state)) continue;
        const difference = ["DIFERENTE", "RUTA_DIFERENTE", "AUSENTE_LOCAL"].includes(state);
        code = Math.max(code, difference ? 1 : 2);
      }
    }
  } catch (error) {
    code = 2;
    report.verificacion = { estado: "DESCONOCIDO", motivo: error.code || error.message };
  }
  if (values.scan?.length) {
    report.alcance_inventario = "Solo nombres en raíces indicadas. Se excluyen enlaces/reparse, .git, .next y node_modules. Un candidato puede ser un informe o una copia. Revise los errores para conocer la cobertura.";
    report.inventarios = values.scan.map(directory => {
      try {
        const result = scan(directory);
        if (result.errores.length) code = 2;
        return result;
      } catch (error) { code = 2; return { raiz: path.resolve(directory), error: error.message }; }
    });
  }
  console.log(JSON.stringify(report, null, 2));
  process.exitCode = code;
}

try { main(); }
catch (error) { console.error(error.message); process.exitCode = 2; }
