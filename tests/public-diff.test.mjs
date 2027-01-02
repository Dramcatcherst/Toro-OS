import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { inspect, revisions, scan } from "../scripts/check-public-diff.mjs";

const synthetic = "qa@" + "mail." + "synthetic.internal";
const patch = lines => "@@ -0,0 +1 @@\n" + lines.join("\n");

test("examines additions, tolerates redactions and reserved examples", () => {
  assert.deepEqual(inspect([], patch(["-" + synthetic, "+qa@example.com", "+a@unit.test"])), {});
  assert.deepEqual(inspect([], patch(["+++" + synthetic, "+a@" + "example.com.internal"])), { contact: 2 });
});
test("classifies sensitive material without logging it", () => {
  const findings = inspect(["a/.env.local", "b/.vercel/project.json", "test.dump", "q.har", "cut.bundle"],
    patch(["+-----BEGIN " + "PRIVATE KEY-----", "+sb_secret_" + "X".repeat(32),
      "+" + "x".repeat(20) + ".supabase.co", "+project_ref=" + "x".repeat(20),
      "+postgres:" + "//user:example@localhost/", "++506" + "20000000"]));
  assert.deepEqual(findings, { "private-file": 5, "private-key": 1, "access-token": 1,
    "project-url": 1, "project-ref": 1, connection: 1, phone: 1 });
  assert.equal(JSON.stringify(findings).includes("localhost"), false);
});
test("CI compares the tested tree to its exact base and rejects unknown inputs", () => {
  const base = "a".repeat(40);
  assert.deepEqual(revisions("--ci", { pull_request: { base: { sha: base } } }), [base, "HEAD"]);
  assert.deepEqual(revisions("--ci", { before: base }), [base, "HEAD"]);
  for (const before of ["HEAD", "0".repeat(40), undefined, "--help"]) {
    assert.throws(() => revisions("--ci", { before }));
  }
});
test("uses the actual staging area, including paths with embedded newlines", t => {
  const cwd = mkdtempSync(join(tmpdir(), "public-diff-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync("git", args, { cwd, stdio: "ignore" });
  git("init", "-q");
  writeFileSync(join(cwd, "notes.md"), synthetic);
  const name = process.platform === "win32" ? "example.har" : "example\nfile.har";
  writeFileSync(join(cwd, name), "");
  git("add", "-f", "--", "notes.md", name);
  writeFileSync(join(cwd, "notes.md"), "changed after staging");
  assert.deepEqual(scan(revisions("--staged"), cwd), { "private-file": 1, contact: 1 });
});

test("distinguishes a Git SSH remote from a contact and catches private scope literals", () => {
  const scope = ["a".repeat(8), "bbbb", "4ccc", "8ddd", "e".repeat(12)].join("-");
  const lines = ["+org_id = '" + scope + "'", "+const project = '" + "a".repeat(20) + "'",
    "+git@" + "github.com:owner/repo.git", "+ssh://git@" + "github.com/owner/repo.git"];
  assert.deepEqual(inspect([], patch(lines)), { "scope-id": 1, "project-ref": 1 });
});

test("permits only the narrow numeric fixture range used by the task tests", () => {
  const marker = "10000000-0000-4000-8000-000000000";
  const lines = ["+org = " + marker + "001", "+p_org: " + marker + "002",
    "+property = " + marker + "902", "+property = " + marker + "abc"];
  assert.deepEqual(inspect([], patch(lines)), { "scope-id": 1 });
});
