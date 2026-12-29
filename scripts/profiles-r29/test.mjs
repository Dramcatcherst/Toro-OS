import { createRequire } from "node:module";
import { randomUUID, randomBytes, createHmac, createHash } from "node:crypto";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const sql = (name) =>
  readFileSync(new URL(name + ".sql", import.meta.url), "utf8");
const hash = (s) => createHash("sha256").update(s).digest("hex");
const hex = () => randomBytes(32).toString("hex");
const key = randomBytes(32);
const ids = Object.fromEntries(
  "binding org prop iid usr actor nid pos role"
    .split(" ")
    .map((k) => [k, randomUUID()]),
);
const build = hex(),
  subject = hex();
const host = process.argv[2];
assert.match(host, /^\/tmp\/r29[-A-Za-z0-9]*$/);
const { Client } = createRequire(host + "/package.json")("pg");
const db = "test_" + hex().slice(0, 12);
const connect = async (database, user) => {
  const c = new Client({
    host,
    port: 5432,
    database,
    user,
    ssl: false,
    statement_timeout: 5000,
  });
  await c.connect();
  await c.query("set time zone 'America/Costa_Rica'");
  return c;
};
async function run() {
  const admin = await connect("postgres", process.env.USER);
  const role = db + "_caller";
  const connections = [];
  try {
    await admin.query("create database " + db);
    await admin.query("create role " + role + " login");
    const owner = await connect(db, process.env.USER);
    connections.push(owner);
    const q = (...args) => owner.query(...args);
    await q(
      sql("fixture").replace(/(?<!:):(\w+)/g, (_, k) =>
        ids[k]
          ? "'" + ids[k] + "'::uuid"
          : "'" + { subject, build }[k] + "'::text",
      ),
    );
    await q(sql("candidate"));
    await q(
      "insert into profiles_r29.keys values('test',$1,$2,$3,now()+interval '10 minutes')",
      [key, ids.binding, build],
    );
    await q(
      "insert into profiles_r29.candidate select org_id,position_id,capability_key,max_mode from position_capabilities",
    );
    const a = await connect(db, role),
      b = await connect(db, role);
    connections.push(a, b);
    const deny = async (fn, code) => assert.rejects(fn, (e) => e.code === code);
    await deny(() => a.query("select * from profiles_r29.keys"), "42501");
    // Disposable test role only.
    await q(
      "grant usage on schema profiles_r29 to " +
        role +
        "; grant execute on function profiles_r29.consume(text,bytea,text) to " +
        role,
    );
    await deny(() => a.query("select * from profiles_r29.keys"), "42501");
    await deny(() => a.query("delete from profiles_r29.events"), "42501");
    await deny(
      () => a.query("insert into employee_feedback default values"),
      "42501",
    );
    const proof = async (
      cap = "feedback.idea",
      body = "Prueba á",
      event = hex(),
    ) => {
      const now = Math.floor(Date.now() / 1000);
      await q(
        "insert into toro_9777_receipts select $1,$1,'inbound',now(),to_timestamp($2) where not exists(select from toro_9777_receipts where event_hash=$1)",
        [event, now],
      );
      return [
        [
          "toro-9777-v3",
          "test",
          event,
          subject,
          ids.org,
          ids.prop,
          ids.actor,
          ids.actor,
          "whatsapp",
          cap,
          body ? "write" : "read",
          hash(body),
          now,
          now + 120,
          build,
        ],
        body,
      ];
    };
    const call = async (client, [arr, body], bad = false) => {
      const wire = JSON.stringify(arr);
      const sig = createHmac("sha256", bad ? randomBytes(32) : key)
        .update(wire)
        .digest();
      return (
        await client.query("select profiles_r29.consume($1,$2,$3) result", [
          wire,
          sig,
          body,
        ])
      ).rows[0].result;
    };
    const p = await proof();
    await deny(() => call(a, p, true), "P0001");
    await deny(() => call(a, [p[0], "alterado"]), "P0001");
    for (const [i, v, code] of [
      [3, hex()],
      [4, randomUUID()],
      [5, randomUUID()],
      [7, randomUUID(), "P0001"],
      [8, "other", "P0001"],
      [10, "read", "P0001"],
      [13, p[0][12] + 151, "P0001"],
      [14, hex(), "P0001"],
    ]) {
      const x = structuredClone(p);
      x[0][i] = v;
      await deny(() => call(a, x), code || "P0002");
    }
    const expired = structuredClone(p);
    expired[0][12] -= 2;
    await q("update toro_9777_receipts set event_at=to_timestamp($1)", [
      expired[0][12],
    ]);
    expired[0][13] = expired[0][12] + 1;
    await deny(() => call(a, expired), "P0001");
    await q(
      "insert into employee_capability_grants select org_id,id,'feedback.idea','revoked','none',null from employees",
    );
    await deny(() => call(a, p), "P0001");
    await q("delete from employee_capability_grants");
    for (const [table, column, value] of [
      ["profiles_r29.keys", "valid_until", "now()"],
      ["position_capabilities", "status", "'pilot'"],
      ["position_capabilities", "requires_approval", "true"],
      ["employee_channel_identities", "revoked_at", "now()"],
      ["identity.organization_memberships", "status", "'suspended'"],
      ["integrations.communication_channel_sessions", "expires_at", "now()"],
    ]) {
      await q("begin");
      await q("update " + table + " set " + column + "=" + value);
      await deny(
        () => call(owner, p),
        ["valid_until", "expires_at"].includes(column) ? "P0001" : "P0002",
      );
      await q("rollback");
    }
    assert.equal(
      (await call(a, await proof("attendance.hours_own", ""))).length,
      1,
    );
    const schedule = await proof("schedule.view_own", "");
    assert.deepEqual(
      (await call(b, schedule)).map((x) => x.assignment_status),
      ["published"],
    );
    await deny(() => call(a, schedule), "23505");
    const count = async () =>
      (
        await q(
          "select (select count(*)::int from profiles_r29.events) events,(select count(*)::int from employee_feedback) feedback,(select count(*)::int from employee_action_receipts where status='succeeded') receipts",
        )
      ).rows[0];
    await q(
      "alter table employee_action_receipts add check(status <> 'succeeded')",
    );
    await deny(() => call(a, p), "23514");
    assert.deepEqual(await count(), { events: 2, feedback: 0, receipts: 0 });
    await q(
      "alter table employee_action_receipts drop constraint employee_action_receipts_status_check",
    );
    for (const finish of ["commit", "rollback"]) {
      const first = finish === "commit" ? p : await proof("feedback.bug");
      await a.query("begin");
      await call(a, first);
      const second = call(b, first).catch((e) => e.code);
      let blocked = false;
      for (let i = 0; i < 100 && !blocked; i++) {
        blocked = (
          await q("select $1=any(pg_blocking_pids($2)) blocked", [
            a.processID,
            b.processID,
          ])
        ).rows[0].blocked;
        if (!blocked) await new Promise((resolve) => setTimeout(resolve, 10));
      }
      assert.ok(blocked);
      await a.query(finish);
      const outcome = await second;
      if (finish === "commit") assert.equal(outcome, "23505");
      else assert.ok(outcome.receipt);
      console.log(
        a.processID,
        b.processID,
        finish,
        "blocked",
        blocked,
        await count(),
      );
    }
    const changedReplay = await proof("feedback.bug", "changed", p[0][2]);
    await deny(() => call(b, changedReplay), "23505");
    assert.deepEqual(await count(), { events: 4, feedback: 2, receipts: 2 });
    console.log("PASS", (await q("show server_version")).rows);
  } finally {
    await Promise.all(connections.map((c) => c.end()));
    await admin.query("drop database if exists " + db);
    await admin.query("drop role if exists " + role);
    await admin.end();
  }
}
run().catch((e) => {
  console.error(e.message, e.where);
  process.exitCode = 1;
});
