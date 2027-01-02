import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

// Report categories and counts only. Never echo lines, paths, matches or subprocess output.
const rules = [
  ["private-key", /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----/],
  ["access-token", /\b(?:gh[pousr]_[A-Za-z0-9]{25,}|github_pat_[\w]{40,}|sb_secret_[\w-]{16,}|sk-(?:proj-|svcacct-)?[\w-]{28,})\b/],
  ["connection", /\b(?:postgres(?:ql)?|mysql):\/\/[^\s/:]+:[^@\s]+@/i],
  ["project-url", /\b[a-z0-9]{20}\.supabase\.co\b/i],
  ["project-ref", /(?:\bproject(?:[_ -]?(?:ref|id))?|proyecto)\s*[\x22'\x60:= ]+\b[a-z0-9]{20}\b/i],
  ["scope-id", /\b(?:org(?:anization)?|property|tenant|hotel|p_org|p_property)(?:_?id)?\b[\x22'\x60:=,\s]+(?![01]0000000-0000-4000-8000-000000000\d{3}\b)[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}\b/i],
  ["contact", /[\w.+-]+@(?!(?:[\w-]+\.)*(?:example\.(?:com|net|org)|invalid|test|localhost)\b(?!\.))[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}\b/i],
  ["phone", /(?:^|[^\d])\+506[ -]?[2-8]\d{3}[ -]?\d{4}(?!\d)/],
];

export function inspect(paths, diff) {
  const counts = new Map();
  const flag = key => counts.set(key, (counts.get(key) ?? 0) + 1);
  for (const path of paths) {
    if (/(?:^|\/)(?:\.env(?:\..*)?|\.toro-data|\.vercel|\.sessions?|\.credentials|credentials\.json|storageState\.json|private-exports?)(?:\/|$)|\.(?:pem|p12|pfx|key|dump|sqlite3?|eml|mbox|har|zip|bak|bundle)$/i.test(path)) flag("private-file");
  }
  let hunk = false;
  for (const line of diff.split("\n")) {
    if (line.startsWith("diff --git ")) hunk = false;
    if (line.startsWith("@@ ")) hunk = true;
    if (!hunk || !line.startsWith("+")) continue;
    const added = line.slice(1).replace(/\bgit@github\.com(?=[:/])/g, "git-host");
    for (const [key, rx] of rules) if (rx.test(added)) flag(key);
  }
  return Object.fromEntries(counts);
}

export function revisions(mode, event = {}) {
  if (mode === "--staged") return ["--cached"];
  if (mode === "--ci") {
    const base = event.pull_request?.base?.sha ?? event.before;
    if (!/^[a-f0-9]{40}$/.test(base ?? "") || /^0+$/.test(base)) throw Error("Missing base");
    return [base, "HEAD"];
  }
  throw Error("Expected --staged or --ci");
}

export function scan(args, cwd = process.cwd()) {
  const git = flags => execFileSync("git", [
    "diff", "--no-color", "--no-renames", "--no-ext-diff", "--no-textconv",
    "--diff-filter=AMT", ...flags, ...args, "--",
  ], { cwd, encoding: "utf8", maxBuffer: 32 * 1024 * 1024, stdio: ["ignore","pipe","pipe"] });
  return inspect(git(["--name-only", "-z"]).split("\0").filter(Boolean),
    git(["--text", "--unified=0"]));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const mode = process.argv[2];
    const event = mode === "--ci" ? JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, "utf8")) : {};
    const counts = scan(revisions(mode, event));
    console.log("Public diff", counts);
    if (Object.keys(counts).length) process.exitCode = 1;
  } catch {
    console.error("Public diff incomplete. Check the event and local Git history.");
    process.exitCode = 2;
  }
}
