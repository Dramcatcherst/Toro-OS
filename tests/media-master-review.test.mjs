import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { inspectManifest, reviewManifest } from "../scripts/media-master/review-manifest.mjs";

const scope = { org_id: "org-demo", property_id: "property-demo" };
const now = new Date("2026-12-20T12:00:00Z");
const fixture = (id, extra = {}) => ({
  ...scope, provider: "dropbox", account_ref: "photos-demo", provider_file_id: id,
  asset_type: "image", filename: "fixture.jpg", byte_size: 100,
  hash_algorithm: "sha256", content_hash: "a".repeat(64), hash_verified: true,
  width: 1440, height: 960, last_verified_at: "2026-12-19T00:00:00Z",
  consumers_verified_at: "2026-12-19T00:00:00Z",
  consumer_check_status: "verified_clear", retention_clearance: true, ...extra,
});
const original = (extra = {}) => fixture("original", { copy_role: "canonical", archived_copy_verified: true, ...extra });
const review = (...items) => reviewManifest({ scope, items }, now);
const item = (r, id) => r.items.find((row) => row.provider_file_id === id);

test("a verified duplicate is a candidate only and the retained original is protected", () => {
  const result = review(original(), fixture("copy"));
  assert.equal(item(result, "original").status, "protect");
  assert.equal(item(result, "copy").status, "review_exact_copy");
  assert.equal(item(result, "copy").retainedFileId, "original");
  assert.equal(result.byAccount[0].potentialLogicalBytes, "100");
  assert.equal(result.measuredQuotaSavings, null);
  assert.equal(result.mode, "recommendations_only");
});

test("each independent cleanup gate defaults to a review with zero suggested bytes", () => {
  for (const options of [
    { consumer_check_status: "pending" }, { consumers_verified_at: undefined },
    { retention_clearance: false }, { last_verified_at: "2026-10-01" },
    { consumers_verified_at: "2026-12-20T13:00:00Z" },
  ]) {
    const result = review(original(), fixture("copy", options));
    assert.equal(item(result, "copy").status, "verify");
    assert.equal(item(result, "copy").potentialLogicalBytes, 0);
  }
  const noOriginal = review(original({ archived_copy_verified: false }), fixture("copy"));
  assert.equal(item(noOriginal, "copy").status, "verify");
});

test("legal, personal and published material remains protected even with exact-copy evidence", () => {
  for (const hold of ["legal", "personal", "published", "financial", "medical"]) {
    const result = review(original(), fixture("copy", { holds: [hold] }));
    assert.equal(item(result, "copy").status, "protect");
    assert.equal(result.byAccount[0].potentialLogicalBytes, "0");
  }
});

test("duplicates are never inferred across accounts, providers, algorithms, encodings or byte sizes", () => {
  for (const delta of [
    { account_ref: "other" }, { provider: "google_drive" },
    { hash_algorithm: "dropbox_content_hash" }, { byte_size: 99 },
    { content_hash: "b".repeat(64) }, { hash_verified: false },
  ]) assert.equal(item(review(original(), fixture("copy", delta)), "copy").potentialLogicalBytes, 0);
});

test("only active, valid, same-scope records can enter the review", () => {
  assert.throws(() => review(fixture("x", { org_id: "other" })), /scope/);
  assert.throws(() => review(fixture("x", { property_id: "other" })), /scope/);
  assert.throws(() => review(fixture("x", { provider: "other" })), /source/);
  const r = review(original({ active: false }), fixture("copy"));
  assert.equal(r.inactive, 1);
  assert.equal(r.items.length, 1);
  assert.equal(r.items[0].potentialLogicalBytes, 0);
});

test("exact replays count once and conflicting copies are rejected", () => {
  const replay = review(original(), fixture("copy"), fixture("copy"));
  assert.equal(replay.repeated, 1);
  assert.equal(replay.byAccount[0].potentialLogicalBytes, "100");
  assert.throws(() => review(fixture("same"), fixture("same", { byte_size: 200 })), /Conflicting observations/);
});

test("similarity and creative quality are separate reasons without cleanup bytes", () => {
  const r = review(
    fixture("x", { similarity_group: "series-demo", hash_verified: false }),
    fixture("y", { similarity_group: "series-demo", hash_verified: false }),
    fixture("small", { width: 320, height: 240, hash_verified: false }),
  );
  assert.equal(item(r, "x").status, "review_similarity");
  assert.equal(item(r, "small").status, "review_quality");
  assert.deepEqual(item(r, "small").quality, ["small_for_commercial_use"]);
  assert.equal(r.byAccount[0].potentialLogicalBytes, "0");
});

test("identity conflicts, unreadable files and MIME mismatch prevent cleanup suggestions", () => {
  for (const flags of [{ identity_conflict: true }, { unreadable: true }, { asset_type: "document" }]) {
    const r = review(original(), fixture("ambiguous", flags));
    assert.equal(item(r, "ambiguous").status, "verify");
    assert.equal(item(r, "ambiguous").potentialLogicalBytes, 0);
  }
  assert.throws(() => review(fixture("dont-ignore", { holds: ["unknown_hold"] })), /protection/);
});

test("native manifest subtypes work without exposing filenames or needing MIME", () => {
  const r = review(
    fixture("jpeg", { asset_type: "image_jpeg", filename: undefined }),
    fixture("webp", { asset_type: "image_webp", filename: undefined }),
    fixture("movie", { asset_type: "video_mp4", filename: undefined }),
  );
  assert.ok(item(r, "jpeg").labels.includes("type:image"));
  assert.ok(item(r, "webp").labels.includes("type:image"));
  assert.ok(item(r, "movie").labels.includes("type:video"));
});

test("the report preserves evidence gaps and omits paths, filenames and unneeded private attributes", () => {
  const result = reviewManifest({
    scope: { ...scope, private_note: "never-in-the-report" },
    items: [fixture("review", { width: null, byte_size: null, local_path: "hidden", alt_es: "corredor" })],
  }, now);
  assert.deepEqual(result.scope, scope);
  assert.deepEqual(item(result, "review").reasons, [
    "missing_subject", "unknown_size", "unknown_dimensions", "pending_usage_rights", "missing_alt_en",
  ]);
  assert.doesNotMatch(JSON.stringify(result), /hidden|never-in-the-report|fixture.jpg|corredor/);
});

test("logical bytes remain exact across multiple files and are split by account", () => {
  const bytes = Number.MAX_SAFE_INTEGER;
  const r = review(original({ byte_size: bytes }), fixture("one", { byte_size: bytes }),
    fixture("two", { byte_size: bytes }), fixture("outside", { byte_size: bytes, account_ref: "other" }));
  assert.equal(r.byAccount[0].potentialLogicalBytes, (BigInt(bytes) * 2n).toString());
  assert.equal(r.byAccount[1].potentialLogicalBytes, "0");
});

test("local inspection computes actual matching hashes and reads a synthetic dark image", async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), "toro-media-test-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const file = path.join(root, "black.png");
  execFileSync("ffmpeg", [
    "-nostdin", "-v", "error", "-f", "lavfi", "-i", "color=black:s=160x120:d=0.1",
    "-threads", "1", "-frames:v", "1", file,
  ]);
  const data = await inspectManifest({ scope, items: [
    original({ local_path: "black.png", filename: "black.png" }),
    fixture("copy", { local_path: "black.png", filename: "black.png" }),
  ] }, root);
  assert.equal(data.items[0].content_hash, data.items[1].content_hash);
  assert.equal(data.items[0].hash_algorithm, "sha256");
  assert.equal(data.items[0].width, 160);
  assert.equal(data.items[0].height, 120);
  assert.deepEqual(data.items[0].pixelSignals.sort(), ["dark_frame", "low_edge_detail"]);
  const r = reviewManifest(data, now);
  assert.equal(item(r, "copy").status, "review_exact_copy");
  await writeFile(path.join(root, "fake.png"), Buffer.from("invalid image file"));
  const failed = await inspectManifest({ scope, items: [
    fixture("fake", { local_path: "fake.png", filename: "fake.png" }),
  ] }, root);
  assert.equal(item(reviewManifest(failed, now), "fake").status, "verify");
});

test("the local reader rejects off-root paths including symlinks", async (t) => {
  const parent = await mkdtemp(path.join(tmpdir(), "toro-media-boundary-"));
  t.after(() => rm(parent, { recursive: true, force: true }));
  const root = await mkdtemp(path.join(parent, "allowed-"));
  await writeFile(path.join(parent, "outside.txt"), "synthetic");
  await symlink(path.join(parent, "outside.txt"), path.join(root, "link.txt"));
  for (const local_path of ["../outside.txt", "link.txt"]) {
    await assert.rejects(inspectManifest({ scope, items: [fixture("escape", { local_path })] }, root), /authorized import directory/);
  }
});

test("video quality samples multiple times and does not treat a dark intro as a dark video", async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), "toro-media-video-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  execFileSync("ffmpeg", [
    "-nostdin", "-v", "error", "-f", "lavfi", "-i", "color=black:s=160x120:d=1.8",
    "-f", "lavfi", "-i", "color=white:s=160x120:d=4.2",
    "-filter_complex", "[0:v][1:v]concat=n=2:v=1:a=0", "-c:v", "mpeg4", "-threads", "1",
    path.join(root, "clip.mp4"),
  ]);
  const data = await inspectManifest({ scope, items: [
    fixture("clip", { asset_type: "video", local_path: "clip.mp4", filename: "clip.mp4" }),
  ] }, root);
  assert.equal(data.items[0].unreadable, undefined);
  assert.ok(data.items[0].pixelSignals.includes("bright_frame"));
  assert.ok(!data.items[0].pixelSignals.includes("dark_frame"));
});

test("PDF inspection distinguishes a useful text layer from a blank page without returning extracted text", async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), "toro-media-pdf-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  function pdf(text) {
    const stream = text ? `BT /F1 18 Tf 20 80 Td (${text}) Tj ET` : "";
    const objects = [
      "<< /Type /Catalog /Pages 2 0 R >>",
      "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
      "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 200] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
      `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    ];
    let data = "%PDF-1.4\n";
    const offsets = objects.map((object, i) => {
      const offset = data.length;
      data += `${i+1} 0 obj\n${object}\nendobj\n`;
      return String(offset).padStart(10, "0") + " 00000 n \n";
    });
    const crossRef = data.length;
    return data + "xref\n0 6\n0000000000 65535 f \n" + offsets.join("")
      + `trailer\n<< /Root 1 0 R /Size 6 >>\nstartxref\n${crossRef}\n%%EOF\n`;
  }
  await writeFile(path.join(root, "text.pdf"), pdf("Fixture text for the document review"));
  await writeFile(path.join(root, "blank.pdf"), pdf(""));
  const data = await inspectManifest({ scope, items: [
    fixture("text", { asset_type: "document_pdf", local_path: "text.pdf", filename: "text.pdf" }),
    fixture("blank", { asset_type: "document_pdf", local_path: "blank.pdf", filename: "blank.pdf" }),
  ] }, root);
  const report = reviewManifest(data, now);
  assert.equal(item(report, "text").documentPages, 1);
  assert.equal(item(report, "text").status, "catalog");
  assert.equal(item(report, "blank").sampledPages, 1);
  assert.equal(item(report, "blank").status, "review_quality");
  assert.deepEqual(item(report, "blank").quality, ["pdf_ocr_unconfirmed", "pdf_weak_text_layer"]);
  assert.doesNotMatch(JSON.stringify(report), /Fixture text/);
});

test("the CLI emits a normal report and refuses overscoped or malformed input", async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), "toro-media-cli-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const script = fileURLToPath(new URL("../scripts/media-master/review-manifest.mjs", import.meta.url));
  const input = path.join(root, "fake-manifest.json");
  await writeFile(input, JSON.stringify({ scope, items: [fixture("asset", { hash_verified: false })] }));
  const result = execFileSync(process.execPath, [script, "--input", input], { encoding: "utf8" });
  assert.equal(JSON.parse(result).reviewed, 1);
  await writeFile(input, '{ "private_note":');
  const failure = spawnSync(process.execPath, [script, "--input", input], { encoding: "utf8" });
  assert.equal(failure.status, 1);
  assert.match(failure.stderr, /Invalid JSON manifest/);
  assert.doesNotMatch(failure.stderr, /private_note/);
});

test("malformed holds cannot silently become an unprotected copy", () => {
  for (const holds of ["legal", { legal: true }, true, 1, null]) {
    assert.throws(() => review(original(), fixture("copy", { holds })), /protection/i);
  }
  assert.equal(item(review(original(), fixture("copy", { holds: [] })), "copy").status, "review_exact_copy");
  assert.equal(item(review(original(), fixture("copy", { holds: undefined })), "copy").status, "review_exact_copy");
});

test("MIME and extension disagreement cannot produce cleanup recommendations", () => {
  const r = review(original(), fixture("copy", {mime_type: "application/pdf", filename: "fixture.jpg"}));
  assert.equal(item(r, "copy").status, "verify");
  assert.equal(item(r, "copy").potentialLogicalBytes, 0);
});

test("conflicting type metadata cannot supply a retained original", () => {
  const r = review(original({mime_type: "application/pdf", filename: "fixture.jpg"}), fixture("copy"));
  assert.equal(item(r, "original").status, "protect");
  assert.equal(item(r, "copy").potentialLogicalBytes, 0);
});

test("unknown generic MIME may fall back to a recognized extension", () => {
  const r = review(original(), fixture("copy", {mime_type: "application/octet-stream"}));
  assert.equal(item(r, "copy").status, "review_exact_copy");
});

test("maximum batch retains the last valid original and preserves all holds", () => {
  const copies = Array.from({length: 1998}, (_, i) => fixture("c" + i, i % 2 ? {} : { holds: ["evidence"] }));
  const result = review(...copies, original({provider_file_id: "stale", last_verified_at: "2025-01-01"}), original());
  assert.equal(result.totals.protect, 1001);
  assert.equal(result.totals.review_exact_copy, 999);
  assert.equal(result.byAccount[0].potentialLogicalBytes, "99900");
  assert.ok(result.items.filter(x => x.status === "review_exact_copy").every(x => x.retainedFileId === "original"));
  assert.throws(() => review(...copies, original(), fixture("a"), fixture("b")), /manifest size/);
});

test("Costa Rica evening and UTC represent the same verification", () => {
  for (const t of ["2026-12-19T22:30:00-06:00","2026-12-20T04:30:00Z"]) {
    const r = review(original(),fixture("copy",{last_verified_at:t}));
    assert.equal(item(r,"copy").status,"review_exact_copy");
  }
});
test("verification must be a real calendar date and unambiguous instant", () => {
  for (const t of ["2026-12-19T04:00:00","2026-11-31T00:00:00Z","2026-12-20T07:00:00-06:00","2026-12-19T24:00:00Z"]) {
    assert.equal(item(review(original(),fixture("copy",{consumers_verified_at:t})),"copy").status,"verify");
  }
});
test("thirty day boundary is inclusive by instant", () => {
  for (const [t,ok] of [["2026-11-20T06:00:00-06:00",true],["2026-11-20T05:59:59.999-06:00",false]]) {
    assert.equal(item(review(original({last_verified_at:t}),fixture("copy")),"copy").potentialLogicalBytes,ok?100:0);
  }
});
