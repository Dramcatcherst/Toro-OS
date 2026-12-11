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
  assert.ok(py.includes('run(cli+["channels","status","--probe","--json"],timeout=14,user=user)'));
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

function simulatedHost(response, { serviceUser = "toro", duplicatedUnits = false, mismatchExe = false, unexpectedPath = false, unsafePermissions = false, wrongVersion = false, wrongEntrypoint = false, rewrittenTitle = false, changedBefore = false, changedAfter = false, reusedPid = false, expectedProbeCalls = null } = {}) {
  const harness = [
    "import os, subprocess, pwd, stat, types, json, builtins, io",
    "node='/opt/openclaw/node-v24.19.0/bin/node'",
    "entry='/opt/openclaw/app-2026.10.1/node_modules/openclaw/dist/index.js'",
    "def fake_pwd(_): return types.SimpleNamespace(pw_uid=1000,pw_gid=1000,pw_dir='/home/toro')",
    "pwd.getpwnam=fake_pwd",
    "os.path.realpath=lambda p: p",
    "os.access=lambda p,m: p==node",
    "os.readlink=lambda p: " + JSON.stringify(mismatchExe ? "/opt/openclaw/node-v24.24.0/bin/node" : "/opt/openclaw/node-v24.19.0/bin/node"),
    "os.stat=lambda p: types.SimpleNamespace(st_uid=1000 if p=='/proc/1234' else 0, st_mode=(stat.S_IFREG if p in (node,entry) else stat.S_IFDIR)|" + (unsafePermissions ? "0o777" : "0o755") + ")",
    "show_calls=0",
    "probe_calls=0",
    "real_open=builtins.open",
    "def fake_open(p,*args,**kwargs):",
    "    if p.startswith('/proc/') and p.endswith('/cmdline'):",
    "        return io.BytesIO(" + (rewrittenTitle ? "b'openclaw-gateway\\0'" : "b'\\0'.join([node.encode(),(" + (wrongEntrypoint ? "entry.replace('2026.10.1','2026.12.1')" : "entry") + ").encode(),b'gateway',b''])") + ")",
    "    if p.startswith('/proc/') and p.endswith('/stat'): return io.BytesIO(b'1234 (node) S '+b'0 '*18+(" + (reusedPid ? "b'9002' if show_calls>=3 else b'9001'" : "b'9001'") + ")+b' 0 0\\n')",
    "    return real_open(p,*args,**kwargs)",
    "builtins.open=fake_open",
    "def fake_run(argv,**kwargs):",
    "    global show_calls,probe_calls",
    "    if argv[0]=='/usr/bin/systemctl' and 'list-units' in argv: data='openclaw.service loaded active running Test\\n' + ('openclaw-other.service loaded active running Test\\n' if " + (duplicatedUnits ? "True" : "False") + " else '')",
    "    elif argv[0]=='/usr/bin/systemctl':",
    "        show_calls+=1",
    "        pid='1235' if (" + (changedBefore ? "show_calls>=2" : changedAfter ? "show_calls>=3" : "False") + ") else '1234'",
    "        data='User=" + serviceUser + "\\nLoadState=loaded\\nActiveState=active\\nSubState=running\\nMainPID='+pid+'\\nExecStart={ path='+node+' ; argv[]='+node+' '+(" + (unexpectedPath ? "'/tmp/other.js'" : "entry") + ")+' gateway ; ignore_errors=no ; }\\n'",
    "    elif '--version' in argv: data='OpenClaw " + (wrongVersion ? "2026.12.1" : "2026.10.1") + "\\n'",
    "    else:",
    "        probe_calls+=1",
    "        data=" + JSON.stringify(JSON.stringify(response)),
    "    return types.SimpleNamespace(stdout=data,stderr='',returncode=0)",
    "subprocess.run=fake_run",
    "exec(compile(" + JSON.stringify(py) + ",'summary','exec'))",
    ...(expectedProbeCalls === null ? [] : ["assert probe_calls==" + expectedProbeCalls]),
  ].join("\n");
  return spawnSync("python3", ["-I", "-c", harness], { encoding: "utf8", timeout: 5000 });
}

test("real-looking provider payload is reduced to safe health state without leaking JIDs", () => {
  const raw = { ts: Date.now(), gatewayReachable: true, channelAccounts: { whatsapp: [
    { enabled: true, accountId: "PRIVATE-ACCOUNT-ID", jid: "SECRET-PHONE-NUMBER", probe: { ok: true } },
  ] } };
  const p = simulatedHost(raw);
  assert.equal(p.status, 0, p.stderr);
  const summary = JSON.parse(p.stdout);
  assert.equal(summary.service, "running");
  assert.equal(summary.cli, "version_observed");
  assert.equal(summary.runtimeVersion, "2026.10.1");
  assert.equal(summary.whatsapp.state, "connected");
  assert.equal(summary.whatsapp.liveProbe, true);
  assert.equal(summary.whatsapp.accountCount, 1);
  for (const secret of ["PRIVATE-ACCOUNT-ID", "SECRET-PHONE-NUMBER", "jid"]) {
    assert.equal(p.stdout.includes(secret), false);
  }
});

test("disconnected probe and unverified service identity fail closed", () => {
  const raw = { ts: Date.now(), gatewayReachable: true, channelAccounts: { whatsapp: [{ enabled: true, accountId: "SECRET", probe: { ok: false } }] } };
  const p = simulatedHost(raw);
  assert.equal(p.status, 0, p.stderr);
  assert.equal(JSON.parse(p.stdout).whatsapp.state, "disconnected");
  const root = simulatedHost(raw, { serviceUser: "root" });
  assert.equal(root.status, 0, root.stderr);
  assert.equal(JSON.parse(root.stdout).cli, "service_identity_unverified");
  assert.equal(JSON.parse(root.stdout).whatsapp.state, "unknown");
});

test("unverified service launcher, candidate executable, or writable path never runs a probe", () => {
  const raw = { ts: Date.now(), gatewayReachable: true, channelAccounts: { whatsapp: [{ enabled: true, probe: { ok: true } }] } };
  for (const options of [{ mismatchExe: true }, { unexpectedPath: true }, { unsafePermissions: true }, { duplicatedUnits: true }]) {
    const p = simulatedHost(raw, options);
    assert.equal(p.status, 0, p.stderr);
    const summary = JSON.parse(p.stdout);
    assert.equal(summary.whatsapp.liveProbe, false);
    assert.equal(summary.whatsapp.state, "unknown");
  }
});
test("missing freshness, missing gateway proof, audit-only and partial account states stay unverified", () => {
  const account = { enabled: true, probe: { ok: true } };
  const valid = { ts: Date.now(), gatewayReachable: true, channelAccounts: { whatsapp: [account] } };
  for (const raw of [
    { ...valid, ts: undefined }, { ...valid, ts: true }, { ...valid, ts: Date.now()-60000 },
    { ...valid, gatewayReachable: undefined }, { ...valid, configOnly: true },
    { ...valid, channelAccounts: { whatsapp: [{ enabled: true, audit: { ok: true } }] } },
    { ...valid, channelAccounts: { whatsapp: [account, { enabled: true }] } }
  ]) {
    const p = simulatedHost(raw);
    assert.equal(p.status, 0, p.stderr);
    const summary = JSON.parse(p.stdout);
    assert.equal(summary.whatsapp.liveProbe, false);
    assert.equal(summary.whatsapp.state, "unknown");
  }
});

test("CLI and actual process entrypoint must match the serving version before probe", () => {
  const raw = { ts: Date.now(), gatewayReachable: true, channelAccounts: { whatsapp: [{ enabled: true, probe: { ok: true } }] } };
  for (const options of [{ wrongVersion: true }, { wrongEntrypoint: true }, { rewrittenTitle: true }]) {
    const p = simulatedHost(raw, { ...options, expectedProbeCalls: 0 });
    assert.equal(p.status, 0, p.stderr);
    const summary = JSON.parse(p.stdout);
    assert.equal(summary.whatsapp.liveProbe, false);
    assert.equal(summary.whatsapp.state, "unknown");
    assert.equal(summary.runtimeVersion, undefined);
  }
});
test("service identity is rechecked before and after probe, including PID reuse", () => {
  const raw = { ts: Date.now(), gatewayReachable: true, channelAccounts: { whatsapp: [{ enabled: true, probe: { ok: true } }] } };
  for (const [options, count] of [[{ changedBefore: true }, 0], [{ changedAfter: true }, 1], [{ reusedPid: true }, 1]]) {
    const p = simulatedHost(raw, { ...options, expectedProbeCalls: count });
    assert.equal(p.status, 0, p.stderr);
    const summary = JSON.parse(p.stdout);
    assert.equal(summary.whatsapp.liveProbe, false);
    assert.equal(summary.whatsapp.state, "unknown");
    assert.equal(summary.runtimeVersion, undefined);
    assert.equal(summary.whatsapp.reason, "service_changed");
  }
});
