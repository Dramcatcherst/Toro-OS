import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { collectHostDiagnostics, summarizeHostCommand, runHostCommand } from "../scripts/openclaw-host-diagnostics.mjs";

const ok = value => ({ status: 0, stdout: JSON.stringify(value), stderr: "" });
const values = {
  "agents.defaults.model": "openai/gpt-5.6-sol",
  "agents.defaults.subagents.model": "openai/gpt-6-luna",
  "agents.defaults.thinkingDefault": "low",
  "agents.defaults.fastModeDefault": "off",
  "agents.defaults.subagents.maxConcurrent": 2,
  "agents.defaults.subagents.runTimeoutSeconds": 300,
};
const canary = "PRIVATE_CANARY_NEVER_EMIT_FIXTURE";
const summarize = (name, value) => summarizeHostCommand(name, ok(value));

test("cost profile invokes only version and the six exact read-only config paths", async () => {
  const calls = [];
  const packet = await collectHostDiagnostics(async (_cmd, args) => {
    calls.push(args);
    return args[0] === "--version" ? { status: 0, stdout: "2026.12.8" } : ok(values[args[2]]);
  }, { profile: "cost" });
  assert.equal(packet.contract, "toro-openclaw-cost-profile-v1");
  assert.equal(packet.commandResults.length, 7);
  assert.deepEqual(calls, [["--version"], ...Object.keys(values).map(path => ["config", "get", path, "--json"])]);
  assert.equal(packet.canDispatch, false);
  assert.equal(packet.configurationMutations, false);
  assert.equal(packet.providerUsage, "not_queried");
  assert.equal(packet.effectiveSessionPolicy, "not_verified");
  assert.equal(packet.whatsapp, undefined);
  assert(packet.commandResults.every(row => row.result === "executed"));
});

test("recognized model is limited to public OpenAI provider/model names", () => {
  assert.deepEqual(summarize("cost_default_model", "openai/gpt-5.6-sol"), {
    name: "cost_default_model", result: "executed",
    model: { recognized: true, provider: "openai", model: "gpt-5.6-sol" },
    fallbackCount: 0, unrecognizedFallbackCount: 0,
  });
  assert.equal(summarize("cost_subagent_model", "openai-codex/gpt-6.1-sol").model.provider, "openai-codex");
});

test("private and unrecognized model values never appear in a summary", () => {
  for (const value of [canary, "openai/" + canary, "https://" + canary, "/private/" + canary,
    { primary: canary, apiKey: canary }, { primary: ["openai/gpt-5.6-sol"] }, null, []]) {
    const row = summarize("cost_default_model", value);
    assert.equal(row.result, "inconclusive");
    assert(!JSON.stringify(row).includes(canary));
  }
});

test("fallbacks expose only counts and never arbitrary metadata or fallback content", () => {
  const row = summarize("cost_default_model", {
    primary: "openai/gpt-5.6-sol", fallbacks: ["openai/gpt-6-luna", canary],
    auth: canary, apiKey: canary, path: canary,
  });
  assert.equal(row.fallbackCount, 2);
  assert.equal(row.unrecognizedFallbackCount, 1);
  assert(!JSON.stringify(row).includes(canary));
  assert.equal(summarize("cost_default_model", { primary: "openai/gpt-5.6-sol", fallbacks: canary }).result, "inconclusive");
  assert.equal(summarize("cost_default_model", { primary: "openai/gpt-5.6-sol", fallbacks: Array(65).fill("openai/gpt-6-luna") }).result, "inconclusive");
});

test("numeric configuration is strictly typed and bounded", () => {
  for (const value of ["2", -1, 1.2, 0, 1025, null, {}, true]) {
    assert.equal(summarize("cost_subagent_concurrency", value).result, "inconclusive");
  }
  assert.equal(summarize("cost_subagent_concurrency", 2).value, 2);
  assert.equal(summarize("cost_subagent_timeout", 0).value, 0);
  assert.equal(summarize("cost_subagent_timeout", 300).value, 300);
  assert.equal(summarize("cost_subagent_timeout", 86401).result, "inconclusive");
});

test("reasoning and speed report explicit enumerated settings without inferring effective policy", () => {
  assert.equal(summarize("cost_thinking", "high").value, "high");
  assert.equal(summarize("cost_speed", "off").value, "off");
  assert.equal(summarize("cost_speed", "ultrafast").value, "ultrafast");
  for (const name of ["cost_thinking", "cost_speed"]) {
    const row = summarize(name, canary);
    assert.equal(row.result, "inconclusive");
    assert(!JSON.stringify(row).includes(canary));
  }
});

test("malformed JSON and CLI failures remain bounded and private", () => {
  const malformed = summarizeHostCommand("cost_default_model", { status: 0, stdout: canary });
  assert.equal(malformed.category, "invalid_json");
  const failure = summarizeHostCommand("cost_default_model", { status: 1, stderr: "unknown command " + canary });
  assert.equal(failure.category, "unsupported_command");
  assert(!JSON.stringify([malformed, failure]).includes(canary));
});

test("a missing CLI skips redundant config launches without pretending defaults were read", async () => {
  let calls = 0;
  const packet = await collectHostDiagnostics(async () => {
    calls += 1; return { status: null, error: { code: "ENOENT" }, stderr: canary };
  }, { profile: "cost" });
  assert.equal(calls, 1);
  assert.equal(packet.commandResults.filter(row => row.result === "skipped").length, 6);
  assert(!JSON.stringify(packet).includes(canary));
});

test("unsupported paths are reported once without repair, write or retry", async () => {
  let calls = 0;
  const packet = await collectHostDiagnostics(async (_cmd, args) => {
    calls += 1;
    return args[0] === "--version" ? { status: 0, stdout: "2026.12.8" } :
      { status: 1, stderr: "unknown option " + canary };
  }, { profile: "cost" });
  assert.equal(calls, 7);
  assert.equal(packet.commandResults.filter(row => row.category === "unsupported_command").length, 6);
  assert(!JSON.stringify(packet).includes(canary));
});

test("unknown collection profile is rejected before any CLI launch", async () => {
  let calls = 0;
  await assert.rejects(() => collectHostDiagnostics(async () => { calls += 1; }, { profile: canary }));
  assert.equal(calls, 0);
});

test("cost profile starts no read when the total budget cannot cover kill grace", async () => {
  let calls = 0;
  const packet = await collectHostDiagnostics(async () => {
    calls += 1;
    return { status: 0, stdout: "2026.12.8" };
  }, { profile: "cost", totalTimeoutMs: 1, commandTimeoutMs: 1, killGraceMs: 1 });
  assert.equal(calls, 0);
  assert.equal(packet.commandResults.filter(row => row.result === "skipped").length, 7);
});

test("real synthetic CLI entrypoint accepts the opt-in profile without invoking a provider", async () => {
  const dir = await mkdtemp(join(tmpdir(), "toro-cost-fixture-"));
  try {
    const cli = join(dir, "synthetic-cli.mjs");
    await writeFile(cli, "const v=" + JSON.stringify(values) +
      ";const a=process.argv.slice(2);if(a[0]==='--version'){console.log('2026.12.8')}else if(a.length===4&&a[0]==='config'&&a[1]==='get'&&a[3]==='--json'&&Object.hasOwn(v,a[2])){console.log(JSON.stringify(v[a[2]]))}else{process.exit(7)}");
    const result = await runHostCommand(process.execPath, [
      resolve("scripts/openclaw-host-diagnostics.mjs"), "--profile", "cost",
      "--cli", cli, "--node", process.execPath,
    ], { timeout: 10000, killGraceMs: 100, maxBuffer: 32768 });
    assert.equal(result.status, 0);
    const packet = JSON.parse(result.stdout);
    assert.equal(packet.contract, "toro-openclaw-cost-profile-v1");
    assert.equal(packet.commandResults.length, 7);
    assert(packet.commandResults.every(row => row.result === "executed"));
    assert.equal(packet.commandResults.find(row => row.name === "cost_subagent_model").model.model, "gpt-6-luna");
  } finally { await rm(dir, { recursive: true, force: true }); }
});
