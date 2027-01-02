import { execFileSync } from "node:child_process";
import { strict as assert } from "node:assert";
import { test } from "node:test";

// Compare Git objects, never customer data or a production connection.
function migrations(ref) {
  const entries = execFileSync("git", ["ls-tree", "-z", ref, "supabase/migrations/"], {
    encoding: "utf8",
  }).split("\0").filter(Boolean);
  const files = new Map();
  for (const entry of entries) {
    const [meta, path] = entry.split("\t");
    if (!path.endsWith(".sql")) continue;
    assert.match(meta, /^100[67]44 blob /, "Migration must be a regular SQL file");
    files.set(path, meta.split(" ")[2]);
  }
  assert.ok(files.size, "Expected tracked migration history");
  return files;
}

function verify(current, base) {
  const versions = new Set();
  for (const path of current.keys()) {
    const version = /^supabase\/migrations\/(\d+)_.+\.sql$/.exec(path)?.[1];
    assert.ok(version, "Migration needs a version");
    assert.ok(!versions.has(version), "Duplicate migration version " + version);
    versions.add(version);
  }
  for (const [path, blob] of base) {
    assert.equal(current.get(path), blob, "Keep history intact. Add a corrective migration for " + path);
  }
}

test("published migrations are append-only and versions are unique", () => {
  const base = process.env.TORO_MIGRATION_BASE;
  if (base) assert.match(base, /^[a-f0-9]{40}$/);
  verify(migrations("HEAD"), base ? migrations(base) : new Map());
});

test("rejects a deleted, edited, renamed or colliding migration", () => {
  const original = ["supabase/migrations/20261201_first.sql", "original"];
  const other = ["supabase/migrations/20261201_other.sql", "other"];
  const base = new Map([original]);
  for (const rows of [[], [[original[0], "changed"]], [other], [original, other]]) {
    assert.throws(() => verify(new Map(rows), base));
  }
  verify(new Map([original, ["supabase/migrations/20261202_fix.sql", "fix"]]), base);
});
