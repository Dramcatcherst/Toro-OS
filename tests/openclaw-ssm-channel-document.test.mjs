import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const document = JSON.parse(readFileSync(new URL("../data/openclaw_ssm_channel_document_v1.json", import.meta.url)));
const step = document.mainSteps?.[0];
const command = step?.inputs?.runCommand?.[0];
const prefix = "/usr/bin/python3 -I - <<'TORO_FIXED_CHANNEL_SUMMARY'\n";
const suffix = "\nTORO_FIXED_CHANNEL_SUMMARY";
const py = typeof command === "string" && command.startsWith(prefix) && command.endsWith(suffix)
  ? command.slice(prefix.length, -suffix.length) : "";

test("SSM document has no parameters, remote shell input, or send capability", () => {
  assert.equal(document.schemaVersion, "2.2");
  assert.equal(document.parameters, undefined);
  assert.equal(document.mainSteps.length, 1);
  assert.equal(step.action, "aws:runShellScript");
  assert.equal(step.name, "ChannelSummary");
  assert.deepEqual(step.precondition, { StringEquals: ["platformType", "Linux"] });
  assert.equal(step.inputs.timeoutSeconds, "35");
  assert.equal(step.inputs.runCommand.length, 1);
  assert.ok(py.length > 1000 && py.length < 30000);
  assert.ok(py.includes('run([cli,"channels","status","--probe","--json"],timeout=14,user=user)'));
  for (const forbidden of ["message send", "channels login", "channels logout", "sudo ", "aws ssm", "shell=True", "curl ", "wget ", "rm -rf"]) {
    assert.equal(py.includes(forbidden), false, forbidden);
  }
  assert.equal((py.match(/print\(/g) ?? []).length, 1);
  assert.ok(py.includes("print(json.dumps(packet"));
});

test("Python diagnostic compiles and returns only an allowlisted summary on a host without a service", () => {
  const syntax = spawnSync("python3", ["-c", "import sys,ast;ast.parse(sys.stdin.read())"], { input: py, encoding: "utf8", timeout: 5000 });
  assert.equal(syntax.status, 0, syntax.stderr);
  const p = spawnSync("python3", ["-I", "-c", py], { encoding: "utf8", timeout: 5000 });
  assert.equal(p.status, 0, p.stderr);
  const summary = JSON.parse(p.stdout);
  assert.equal(summary.schemaVersion, 1);
  assert.equal(summary.privacy, "summary_only");
  assert.equal(summary.whatsapp.state, "unknown");
  assert.equal(summary.whatsapp.liveProbe, false);
  assert.equal(JSON.stringify(summary).includes("authDir"), false);
  assert.equal(JSON.stringify(summary).includes("jid"), false);
});

function simulatedHost(response, { serviceUser = "toro", duplicatedUnits = false } = {}) {
  const harness = [
    "import os, subprocess, pwd, glob, types, json",
    "def fake_pwd(_): return types.SimpleNamespace(pw_uid=1000,pw_gid=1000,pw_dir='/home/toro')",
    "pwd.getpwnam=fake_pwd",
    "os.path.isfile=lambda p: p=='/usr/local/bin/openclaw'",
    "os.access=lambda p,m: p=='/usr/local/bin/openclaw'",
    "glob.glob=lambda p: []",
    "def fake_run(argv,**kwargs):",
    "    if argv[0]=='/usr/bin/systemctl' and 'list-units' in argv: data='openclaw.service loaded active running Test\\n' * (2 if " + (duplicatedUnits ? "True" : "False") + " else 1)",
    "    elif argv[0]=='/usr/bin/systemctl': data='User=" + serviceUser + "\\nLoadState=loaded\\nActiveState=active\\nSubState=running\\n'",
    "    elif '--version' in argv: data='OpenClaw 2026.12.1\\n'",
    "    else: data=" + JSON.stringify(JSON.stringify(response)),
    "    return types.SimpleNamespace(stdout=data,stderr='',returncode=0)",
    "subprocess.run=fake_run",
    "exec(compile(" + JSON.stringify(py) + ",'summary','exec'))",
  ].join("\n");
  return spawnSync("python3", ["-I", "-c", harness], { encoding: "utf8", timeout: 5000 });
}

test("real-looking provider payload is reduced to safe health state without leaking JIDs", () => {
  const raw = { ts: Date.now(), channelAccounts: { whatsapp: [
    { enabled: true, accountId: "PRIVATE-ACCOUNT-ID", jid: "SECRET-PHONE-NUMBER", probe: { ok: true } },
  ] } };
  const p = simulatedHost(raw);
  assert.equal(p.status, 0, p.stderr);
  const summary = JSON.parse(p.stdout);
  assert.equal(summary.service, "running");
  assert.equal(summary.cli, "version_observed");
  assert.equal(summary.whatsapp.state, "connected");
  assert.equal(summary.whatsapp.liveProbe, true);
  assert.equal(summary.whatsapp.accountCount, 1);
  for (const secret of ["PRIVATE-ACCOUNT-ID", "SECRET-PHONE-NUMBER", "jid"]) {
    assert.equal(p.stdout.includes(secret), false);
  }
});

test("disconnected probe and unverified service identity fail closed", () => {
  const raw = { channelAccounts: { whatsapp: [{ accountId: "SECRET", probe: { ok: false } }] } };
  const p = simulatedHost(raw);
  assert.equal(p.status, 0, p.stderr);
  assert.equal(JSON.parse(p.stdout).whatsapp.state, "disconnected");
  const root = simulatedHost(raw, { serviceUser: "root" });
  assert.equal(root.status, 0, root.stderr);
  assert.equal(JSON.parse(root.stdout).cli, "service_identity_unverified");
  assert.equal(JSON.parse(root.stdout).whatsapp.state, "unknown");
});
