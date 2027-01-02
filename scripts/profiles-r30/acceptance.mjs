import { fork } from "node:child_process";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { randomUUID, randomBytes, createHmac } from "node:crypto";
import assert from "node:assert/strict";
import { load, hash, extend } from "./bridge.mjs";
const [host, dir] = process.argv.slice(2);
assert.match(host, /^\/tmp\/r30[A-Za-z0-9]{8}$/);
const { Client } = createRequire(host + "/package.json")("pg");
const original = readFileSync(dir + "/v3-bridge.mjs", "utf8");
const build = hash(extend(original));
const rpc = readFileSync(dir + "/rpc.txt", "utf8");
assert.equal(
  hash(rpc),
  "e70495bb901f4cf7edf2aa6aaa1178f3ab9f5a84cfcb49b37c929e5ea72984b3",
);
const ids = Object.fromEntries(
  "binding org prop actor usr pos role iid nid issuer"
    .split(" ")
    .map((k) => [k, randomUUID()]),
);
const sql = (name) =>
  readFileSync(new URL(name + ".sql", import.meta.url), "utf8");
const r29 = (name) => sql("../profiles-r29/" + name);
assert.equal(
  hash(r29("candidate")),
  "230f2df745595cc597b9cb620ed7651bd93d1146386ef8d5912b66b430eff012",
);
const fixture = (s) =>
  s.replace(/(?<!:):(\w+)/g, (_, k) =>
    ids[k]
      ? "'" + ids[k] + "'::uuid"
      : "'" + (k === "build" ? build : "empty") + "'::text",
  );
const src = rpc.replace(
  /(b|o|p|issuer_id) constant uuid := '[a-f0-9-]+'/g,
  (_, k) =>
    k +
    " constant uuid := '" +
    ids[{ b: "binding", o: "org", p: "prop", issuer_id: "issuer" }[k]] +
    "'",
);
const db = new Client({
  host,
  port: 5432,
  database: "postgres",
  user: process.env.USER,
  ssl: false,
  statement_timeout: 5000,
});
await db.connect();
const q = (...args) => db.query(...args);
const to = "15555550123",
  pepper = randomBytes(32).toString("hex"),
  meta = randomBytes(32);
const stamp = () => Math.floor(Date.now() / 1000);
const job = (text) => {
  const messageId = "wamid." + randomUUID();
  return {
    text,
    to,
    messageId,
    hash: hash(messageId),
    timestamp: stamp() * 1000,
  };
};
const receipt = (j) =>
  q(
    "insert into toro_9777_receipts values($1,$1,'inbound',now(),to_timestamp($2))",
    [j.hash, j.timestamp / 1000],
  );
let child, token;
async function auth(text, enabled) {
  const j = job(text);
  await receipt(j);
  const v3 = await load(original, enabled);
  return v3.runV3(j, {
    now: Date.now,
    pepper,
    build: hash(extend(original, enabled)),
    quota: async () => true,
    send: async (answer) => {
      token = answer.match(/activar ([a-f0-9]{64})/i)?.[1];
    },
    rpc: async (args) =>
      (
        await q(
          "select public.toro_9777_v3_operation($1,$2,$3,$4,$5,$6,$7,$8) result",
          Object.values(args),
        )
      ).rows[0].result,
  });
}
async function request(payload) {
  const reply = once(child, "message", { signal: AbortSignal.timeout(5000) });
  child.send(payload);
  return (await reply)[0];
}
async function signed(text, endpoint = "fixture9777") {
  const j = job(text);
  const raw = JSON.stringify({
    object: "whatsapp_business_account",
    entry: [
      {
        id: "fixture",
        changes: [
          {
            field: "messages",
            value: {
              messaging_product: "whatsapp",
              metadata: { phone_number_id: endpoint },
              messages: [
                {
                  type: "text",
                  from: to,
                  timestamp: String(j.timestamp / 1000),
                  id: j.messageId,
                  text: { body: text },
                },
              ],
            },
          },
        ],
      },
    ],
  });
  const signature =
    "sha256=" + createHmac("sha256", meta).update(raw).digest("hex");
  return { raw, signature, j };
}
try {
  await q("set time zone 'America/Costa_Rica'");
  await q(fixture(r29("fixture") + "\n" + sql("setup")));
  await q(
    "create function public.toro_9777_v3_operation(p_kind text,p_message_hash text,p_subject_hash text,p_occurred_at timestamptz,p_build_hash text,p_token_hash text,p_room_id uuid,p_phone_hash text) returns jsonb language plpgsql set search_path='' as $v3$" +
      src +
      "$v3$",
  );
  await q(r29("candidate"));
  assert.equal((await auth("TORO solicitar acceso", true)).state, "issued");
  assert.match(token, /^[a-f0-9]{64}$/);
  assert.equal((await auth("TORO activar " + token, true)).state, "enrolled");
  const [{ subject_hash: subject }] = (
    await q(
      "select subject_hash from employee_channel_identities where status='active'",
    )
  ).rows;
  console.log("V3 issue + enrollment OK", build);
  const scope = {
    subject,
    kid: "lab",
    org: ids.org,
    prop: ids.prop,
    actor: ids.actor,
    endpoint: "fixture9777",
    account: "fixture",
  };
  const secret = randomBytes(32);
  await q(
    "insert into profiles_r29.keys values('lab',$1,$2,$3,now()+interval '10 minutes')",
    [secret, ids.binding, build],
  );
  await q(
    "insert into profiles_r29.candidate select org_id,position_id,capability_key,max_mode from position_capabilities",
  );
  child = fork(new URL("./signer.mjs", import.meta.url), [], {
    serialization: "advanced",
    env: {},
    execArgv: ["--permission", "--allow-fs-read=" + import.meta.dirname],
  });
  assert.ok(
    (await request({ secret, meta, pepper, scope, source: original })).ready,
  );
  secret.fill(0);
  const challenge = await signed("TORO perfil horas");
  assert.ok((await request({ ...challenge, raw: challenge.raw + " " })).denied);
  assert.ok((await request(await signed("TORO perfil horas", "other"))).denied);
  assert.ok((await request(await signed("TORO perfil admin"))).denied);
  const submit = async (proof) =>
    (
      await q("select profiles_r29.consume($1,$2,$3) result", [
        proof.wire,
        proof.mac,
        proof.body,
      ])
    ).rows[0].result;
  for (const command of [
    "horas",
    "turnos",
    "idea Aceptación",
    "error Prueba",
  ]) {
    const payload = await signed("TORO perfil " + command);
    await receipt(payload.j);
    const proof = await request(payload);
    assert.ok(proof.wire);
    const answer = await submit(proof);
    if (command === "horas") assert.equal(answer[0].actual_worked_minutes, 360);
    else if (command === "turnos")
      assert.equal(answer[0].assignment_status, "published");
    else assert.ok(answer.receipt);
  }
  console.log("Signed V3 profile acceptance OK");
  const pending = await request(challenge);
  await receipt(challenge.j);
  child.kill();
  child = null;
  await q(sql("rollback"));
  await assert.rejects(
    () => submit(pending),
    (e) => e.code === "P0002",
  );
  for (const command of [
    "TORO perfil horas",
    "/toro  perfil idea privado",
    "TORO perfil",
  ]) {
    assert.deepEqual(await auth(command, false), {
      handled: true,
      state: "denied",
    });
  }
  // Independent positive control on a fresh synthetic enrollment inside a rolled-back transaction.
  await q("begin");
  try {
    await q(
      "truncate employee_channel_identities,employee_channel_enrollments,integrations.communication_channel_sessions,integrations.communication_channel_receipts",
    );
    assert.equal((await auth("TORO solicitar acceso", false)).state, "issued");
    assert.equal(
      (await auth("TORO activar " + token, false)).state,
      "enrolled",
    );
  } finally {
    await q("rollback");
  }
  assert.equal((await auth("TORO solicitar acceso", false)).state, "denied");
  const counts = async () =>
    (
      await q(
        "select (select count(*)::int from profiles_r29.keys) keys,(select count(*)::int from profiles_r29.events) events,(select count(*)::int from employee_action_receipts where status='succeeded') receipts,(select count(*)::int from employee_feedback) messages",
      )
    ).rows[0];
  assert.deepEqual(await counts(), {
    keys: 0,
    events: 4,
    receipts: 2,
    messages: 2,
  });
  console.log("Rollback OK", await counts());
} finally {
  child?.kill();
  await db.end();
}
