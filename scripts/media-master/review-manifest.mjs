import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { createReadStream } from "node:fs";
import { open, realpath, stat } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { isDeepStrictEqual, parseArgs } from "node:util";

const maxItems = 2000;
const maxManifestBytes = 8 * 1024 * 1024;
const maxInspections = 50;
const maxFileBytes = 512 * 1024 * 1024;
const providers = new Set(["dropbox", "google_drive", "google_photos", "gmail", "eagle", "local"]);
const kinds = new Set(["image", "video", "document", "audio", "archive", "other"]);
const holdReasons = new Set(["legal", "financial", "identity", "medical", "evidence", "personal", "published"]);
const hashes = { sha256: /^[a-f0-9]{64}$/, dropbox_content_hash: /^[a-f0-9]{64}$/ };
const reviewStates = [
  "protect", "verify", "review_exact_copy", "review_similarity", "review_quality", "catalog",
];
const key = (row) => JSON.stringify([row.provider, row.account_ref, row.provider_file_id]);
const token = (value) => typeof value === "string" && /^[\p{L}\p{N}_.:@/-]{1,160}$/u.test(value);
const positive = (n) => Number.isSafeInteger(n) && n > 0;
const exact = (rows) => rows.filter((r) => r.content_hash && positive(r.byte_size));
const passed = (row) => row.consumer_check_status === "verified_clear";
const dateValue = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}(?:T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-](?:[01]\d|2[0-3]):?[0-5]\d))?$/i.test(value)) return null;
  // Validate the calendar day before converting an offset timestamp to UTC.
  const day = value.slice(0, 10);
  const midnight = Date.parse(day);
  if (!Number.isFinite(midnight) || new Date(midnight).toISOString().slice(0, 10) !== day) return null;
  const instant = Date.parse(value);
  return Number.isFinite(instant) ? instant : null;
};

function fail(message) {
  throw new Error(message);
}

function inferredKind(mime, name) {
  const m = typeof mime === "string" ? mime.toLowerCase().split(";")[0].trim() : "";
  const ext = typeof name === "string" ? path.extname(name).toLowerCase() : "";
  if (/^image\//.test(m) || [".jpg", ".jpeg", ".png", ".webp", ".heic", ".tif", ".tiff", ".gif"].includes(ext)) return "image";
  if (/^video\//.test(m) || [".mov", ".mp4", ".m4v", ".webm", ".mkv", ".avi"].includes(ext)) return "video";
  if (/^audio\//.test(m) || [".wav", ".m4a", ".flac", ".aac", ".mp3", ".ogg"].includes(ext)) return "audio";
  if (/pdf|wordprocessingml|spreadsheetml|presentationml|msword|^text\//.test(m)
    || [".doc", ".docx", ".pdf", ".csv", ".xls", ".xlsx", ".ppt", ".pptx", ".txt", ".md", ".xml"].includes(ext)) return "document";
  if (/zip|compressed|archive/.test(m) || [".zip", ".7z", ".rar", ".gz"].includes(ext)) return "archive";
  return "other";
}

function normalize(row, scope, index) {
  if (!row || typeof row !== "object" || row.org_id !== scope.org_id
    || row.property_id !== scope.property_id || !providers.has(row.provider)
    || !token(row.account_ref) || !token(row.provider_file_id)) fail(`Invalid source or scope at row ${index + 1}`);
  const mimeKind = inferredKind(row.mime_type, undefined);
  const extensionKind = inferredKind(undefined, row.filename);
  const expected = mimeKind !== "other" ? mimeKind : extensionKind;
  const sourceKindConflict = mimeKind !== "other" && extensionKind !== "other" && mimeKind !== extensionKind;
  const manifestFamily = typeof row.asset_type === "string" ? row.asset_type.trim().toLowerCase().split(/[_/]/, 1)[0] : null;
  const declared = kinds.has(manifestFamily) ? manifestFamily : null;
  if (row.holds !== undefined && !Array.isArray(row.holds)) fail(`Invalid protection reasons at row ${index + 1}`);
  const holds = row.holds ?? [];
  if (holds.some((h) => !holdReasons.has(h))) fail(`Unknown protection reason at row ${index + 1}`);
  const algorithm = Object.hasOwn(hashes, row.hash_algorithm) ? row.hash_algorithm : null;
  const digest = typeof row.content_hash === "string" ? row.content_hash.toLowerCase() : "";
  const verified = dateValue(row.last_verified_at);
  const checked = dateValue(row.consumers_verified_at);
  return {
    provider: row.provider, account_ref: row.account_ref, provider_file_id: row.provider_file_id,
    kind: declared || expected, declaredKindConflict: sourceKindConflict || (!!declared && expected !== "other" && declared !== expected),
    byte_size: positive(row.byte_size) ? row.byte_size : null,
    hash_algorithm: algorithm,
    content_hash: row.hash_verified === true && algorithm && hashes[algorithm].test(digest) ? digest : null,
    width: positive(row.width) ? row.width : null, height: positive(row.height) ? row.height : null,
    active: row.active !== false,
    verified, checked, archived_copy_verified: row.archived_copy_verified === true,
    retention_clearance: row.retention_clearance === true,
    canonical: row.copy_role === "canonical", holds: [...new Set(holds)].sort(),
    consumer_check_status: row.consumer_check_status,
    subject: token(row.subject_key) ? row.subject_key : null,
    rights_verified: row.rights_verified === true,
    field_conflict: row.identity_conflict === true,
    unreadable: row.unreadable === true,
    similarity_group: token(row.similarity_group) ? row.similarity_group : null,
    altMissing: ["es", "en"].filter((language) => !(typeof row[`alt_${language}`] === "string" && row[`alt_${language}`].trim())),
    pixelSignals: Array.isArray(row.pixelSignals) ? row.pixelSignals.filter((signal) =>
      ["dark_frame", "bright_frame", "low_edge_detail"].includes(signal)) : [],
    documentSignals: Array.isArray(row.documentSignals) ? row.documentSignals.filter((signal) =>
      ["pdf_weak_text_layer", "pdf_ocr_text_on_sample", "pdf_ocr_unconfirmed", "pdf_ocr_unavailable"].includes(signal)) : [],
    documentPages: positive(row.documentPages) ? row.documentPages : null,
    sampledPages: positive(row.sampledPages) ? row.sampledPages : null,
  };
}

function quality(row) {
  const signals = new Set([...row.pixelSignals, ...row.documentSignals]);
  if ((row.kind === "image" || row.kind === "video") && row.width && row.height
    && Math.max(row.width, row.height) < 1280) signals.add("small_for_commercial_use");
  if (row.unreadable) signals.add("preview_failed");
  return [...signals].sort();
}

function groupBy(rows, toKey) {
  const groups = new Map();
  for (const row of rows) {
    const groupKey = toKey(row);
    if (!groups.has(groupKey)) groups.set(groupKey, []);
    groups.get(groupKey).push(row);
  }
  return groups;
}

export function reviewManifest(manifest, now = new Date()) {
  const scope = manifest?.scope;
  if (!scope || !token(scope.org_id) || !(scope.property_id === null || token(scope.property_id))
    || !Array.isArray(manifest.items) || manifest.items.length > maxItems
    || !Number.isFinite(now.getTime())) fail("Invalid scope, date or manifest size");
  const owners = new Map();
  let repeated = 0;
  for (const [index, raw] of manifest.items.entries()) {
    const row = normalize(raw, scope, index);
    const identity = key(row);
    const previous = owners.get(identity);
    if (previous) {
      if (!isDeepStrictEqual(previous, row)) fail(`Conflicting observations at row ${index + 1}`);
      repeated++;
    } else owners.set(identity, row);
  }
  const rows = [...owners.values()].filter((r) => r.active);
  const live = (value) => typeof value === "number"
    && value <= now.getTime() && now.getTime() - value <= 30 * 24 * 3600 * 1000;
  const storageGroup = (r) => JSON.stringify([r.provider, r.account_ref]);
  const hashGroup = (r) => JSON.stringify([storageGroup(r), r.hash_algorithm, r.content_hash, r.byte_size, r.kind]);
  const exactGroups = groupBy(exact(rows), hashGroup);
  const keepers = new Map();
  for (const group of exactGroups.values()) {
    if (group.length > 1) keepers.set(group, group.find((r) => r.canonical && r.archived_copy_verified
      && live(r.verified) && !r.field_conflict && !r.declaredKindConflict && !r.unreadable));
  }
  const similarity = groupBy(rows.filter((r) => r.similarity_group),
    (r) => JSON.stringify([storageGroup(r), r.similarity_group, r.kind]));
  const assessments = rows.map((row) => {
    const flags = quality(row);
    const labels = [`type:${row.kind}`];
    const notes = [];
    if (!row.subject) notes.push("missing_subject");
    if (!row.byte_size) notes.push("unknown_size");
    if (row.kind === "image" || row.kind === "video") {
      if (!row.width || !row.height) notes.push("unknown_dimensions");
      if (!row.rights_verified) notes.push("pending_usage_rights");
      notes.push(...row.altMissing.map((lang) => `missing_alt_${lang}`));
    }
    const members = row.content_hash ? exactGroups.get(hashGroup(row)) || [] : [];
    const keeper = keepers.get(members);
    const hasSimilarity = row.similarity_group &&
      similarity.get(JSON.stringify([storageGroup(row), row.similarity_group, row.kind]))?.length > 1;
    let status = "catalog";
    let potentialLogicalBytes = 0;
    if (row.canonical || row.holds.length) {
      status = "protect";
      notes.push(...row.holds.map((reason) => `hold:${reason}`));
      if (row.canonical) notes.push("canonical_original");
    } else if (row.declaredKindConflict || row.field_conflict || row.unreadable) {
      status = "verify";
      if (row.declaredKindConflict) notes.push("file_type_conflict");
      if (row.field_conflict) notes.push("identity_conflict");
    } else if (members.length > 1) {
      status = keeper && row.retention_clearance && passed(row) && live(row.verified) && live(row.checked)
        ? "review_exact_copy" : "verify";
      notes.push("identical_bytes_same_account");
      if (!keeper) notes.push("no_verified_retained_original");
      if (!row.retention_clearance) notes.push("retention_clearance_missing");
      if (!passed(row) || !live(row.checked)) notes.push("consumer_check_missing_or_stale");
      if (!live(row.verified)) notes.push("source_verification_missing_or_stale");
      if (status === "review_exact_copy") potentialLogicalBytes = row.byte_size;
    } else if (hasSimilarity) {
      status = "review_similarity";
      notes.push("visual_similarity_requires_comparison");
    } else if (flags.length) {
      status = "review_quality";
    }
    labels.push(`review:${status}`);
    return {
      provider: row.provider, account_ref: row.account_ref, provider_file_id: row.provider_file_id,
      status, labels, quality: flags, reasons: notes, potentialLogicalBytes,
      ...(row.documentPages ? { documentPages: row.documentPages, sampledPages: row.sampledPages } : {}),
      ...(status === "review_exact_copy" ? { retainedFileId: keeper.provider_file_id } : {}),
    };
  });
  const totals = Object.fromEntries(reviewStates.map((state) => [state, 0]));
  const accountTotals = new Map();
  for (const result of assessments) {
    totals[result.status]++;
    const accountKey = storageGroup(result);
    const account = accountTotals.get(accountKey) || {
      provider: result.provider, account_ref: result.account_ref, potentialLogicalBytes: "0", reviewed: 0,
    };
    account.reviewed++;
    account.potentialLogicalBytes = (BigInt(account.potentialLogicalBytes) + BigInt(result.potentialLogicalBytes)).toString();
    accountTotals.set(accountKey, account);
  }
  return {
    schemaVersion: 1, mode: "recommendations_only",
    scope: { org_id: scope.org_id, property_id: scope.property_id },
    asOf: now.toISOString(), received: manifest.items.length,
    repeated, inactive: owners.size - rows.length, reviewed: rows.length, totals,
    measuredQuotaSavings: null, byAccount: [...accountTotals.values()], items: assessments,
  };
}

const supportedVisualExtensions = new Set([".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff", ".gif", ".mov", ".mp4", ".webm", ".mkv", ".avi"]);
const permittedFormats = "image2,jpeg_pipe,png_pipe,webp_pipe,tiff_pipe,gif,mov,mp4,m4a,3gp,3g2,mj2,matroska,webm,avi";

function inspectPdf(target) {
  const options = { timeout: 9000, maxBuffer: 256 * 1024, stdio: ["ignore", "pipe", "ignore"] };
  const info = execFileSync("pdfinfo", [target], { ...options, env: { ...process.env, LC_ALL: "C" } });
  const documentPages = Number(info.toString().match(/^Pages:\s+(\d+)/m)?.[1]);
  if (!positive(documentPages)) fail("Unable to determine PDF page count");
  const pages = [...new Set([1, Math.ceil(documentPages / 2), documentPages])];
  const weak = [];
  const readableGlyphs = (data) => (data.toString("utf8").match(/[\p{L}\p{N}]/gu) || []).length;
  for (const page of pages) {
    const text = execFileSync("pdftotext", ["-f", String(page), "-l", String(page), "-nopgbrk", target, "-"], options);
    if (readableGlyphs(text) < 12) weak.push(page);
  }
  const documentSignals = [];
  if (weak.length) {
    documentSignals.push("pdf_weak_text_layer");
    try {
      const sample = execFileSync("pdftoppm", [
        "-f", String(weak[0]), "-l", String(weak[0]), "-scale-to", "1200", "-singlefile", "-png", target,
      ], { ...options, maxBuffer: 3 * 1024 * 1024 });
      const ocr = execFileSync("tesseract", ["stdin", "stdout", "--psm", "11"], {
        ...options, input: sample, stdio: ["pipe", "pipe", "ignore"],
      });
      documentSignals.push(readableGlyphs(ocr) >= 12 ? "pdf_ocr_text_on_sample" : "pdf_ocr_unconfirmed");
    } catch {
      documentSignals.push("pdf_ocr_unavailable");
    }
  }
  return { documentPages, sampledPages: pages.length, documentSignals };
}

async function inspectFile(root, row) {
  const candidate = path.resolve(root, row.local_path);
  const target = await realpath(candidate);
  const rel = path.relative(root, target);
  if (!rel || rel === ".." || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel)) fail("File leaves authorized import directory");
  const before = await stat(target);
  if (!before.isFile() || before.size < 1 || before.size > maxFileBytes) fail("Unsupported local file or size");
  const digest = createHash("sha256");
  for await (const chunk of createReadStream(target)) digest.update(chunk);
  const result = { ...row, byte_size: before.size, content_hash: digest.digest("hex"), hash_algorithm: "sha256", hash_verified: true };
  const kind = inferredKind(row.mime_type, row.filename || target);
  if ((kind === "image" || kind === "video") && supportedVisualExtensions.has(path.extname(target).toLowerCase())) {
    try {
      const probe = execFileSync("ffprobe", [
        "-v", "error", "-protocol_whitelist", "file,pipe", "-format_whitelist", permittedFormats,
        "-select_streams", "v:0", "-show_entries", "stream=width,height:format=duration", "-of", "json", target,
      ], { timeout: 9000, maxBuffer: 65536, stdio: ["ignore", "pipe", "ignore"] });
      const meta = JSON.parse(probe.toString());
      const frame = meta.streams?.[0];
      if (!positive(frame?.width) || !positive(frame?.height)) fail("Missing video stream");
      Object.assign(result, { width: frame.width, height: frame.height });
      const duration = Number(meta.format?.duration);
      const timestamps = kind === "video" && Number.isFinite(duration) && duration > 2
        ? [duration * .15, duration * .5, duration * .85] : [0];
      const histogram = new Map();
      for (const timestamp of timestamps) {
        const pixels = execFileSync("ffmpeg", [
          "-nostdin", "-v", "error", "-protocol_whitelist", "file,pipe", "-format_whitelist", permittedFormats,
          "-ss", String(timestamp), "-i", target,
          "-map", "0:v:0", "-frames:v", "1", "-vf", "scale=64:64", "-pix_fmt", "gray", "-f", "rawvideo", "pipe:1",
        ], { timeout: 9000, maxBuffer: 8192, stdio: ["ignore", "pipe", "ignore"] });
        if (pixels.length !== 4096) fail("Preview incomplete");
        const dark = pixels.reduce((n, p) => n + (p <= 24 ? 1 : 0), 0);
        const light = pixels.reduce((n, p) => n + (p >= 231 ? 1 : 0), 0);
        let edges = 0;
        for (let index = 0; index < pixels.length; index++) {
          if (index % 64 && Math.abs(pixels[index] - pixels[index - 1]) >= 32) edges++;
        }
        for (const [hit, signal] of [[dark > 3686, "dark_frame"], [light > 3686, "bright_frame"], [edges < 41, "low_edge_detail"]]) {
          if (hit) histogram.set(signal, (histogram.get(signal) || 0) + 1);
        }
      }
      result.pixelSignals = [...histogram].filter(([, n]) => n > timestamps.length / 2).map(([signal]) => signal);
    } catch {
      result.unreadable = true;
    }
  }
  if (kind === "document" && path.extname(target).toLowerCase() === ".pdf") {
    try {
      Object.assign(result, inspectPdf(target));
    } catch {
      result.unreadable = true;
    }
  }
  const after = await stat(target);
  if (before.dev !== after.dev || before.ino !== after.ino || before.size !== after.size
    || before.mtimeMs !== after.mtimeMs || before.ctimeMs !== after.ctimeMs) fail("File changed during review");
  return result;
}

export async function inspectManifest(manifest, directory) {
  reviewManifest(manifest);
  const root = await realpath(directory);
  const items = manifest.items.filter((row) => row.local_path !== undefined);
  if (items.length > maxInspections || items.some((row) => typeof row.local_path !== "string" || row.local_path.includes("\0") || path.isAbsolute(row.local_path))) {
    fail("Too many inspections or invalid local file paths");
  }
  const result = [];
  for (const row of manifest.items) result.push(row.local_path === undefined ? row : await inspectFile(root, row));
  return { ...manifest, items: result };
}

async function main() {
  const { values } = parseArgs({ options: { input: { type: "string" }, "file-root": { type: "string" } } });
  if (!values.input) fail("Usage: node scripts/media-master/review-manifest.mjs --input manifest.json [--file-root approved-directory]");
  const input = await open(values.input, "r");
  let manifest;
  try {
    const info = await input.stat();
    if (!info.isFile() || info.size > maxManifestBytes) fail("Manifest must be a regular file of no more than 8 MB");
    const data = Buffer.alloc(maxManifestBytes + 1);
    let length = 0;
    while (length < data.length) {
      const read = await input.read(data, length, data.length - length, null);
      if (!read.bytesRead) break;
      length += read.bytesRead;
    }
    if (length > maxManifestBytes) fail("Manifest exceeds 8 MB");
    try { manifest = JSON.parse(data.toString("utf8", 0, length)); }
    catch { fail("Invalid JSON manifest"); }
  } finally {
    await input.close();
  }
  if (values["file-root"]) manifest = await inspectManifest(manifest, values["file-root"]);
  process.stdout.write(JSON.stringify(reviewManifest(manifest), null, 2) + "\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error.code ? `Media review failed (${error.code})` : error.message);
    process.exitCode = 1;
  });
}
