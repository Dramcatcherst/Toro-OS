// Explicit, opt-in integration suite. PostgreSQL and pg are supplied by the
// caller, exactly as in tests/control-plane-postgres-concurrency.test.mjs.
// The routing/preparation functions are real; the SQL writer below is a fixture.
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
import { prepareEmployeeAction, routeEmployeeDale } from "./employee-dale";

if (process.env.TORO_SQL_TEST_ISOLATED_POSTGRES !== "1")
  throw Error("Explicit disposable PostgreSQL QA opt-in required");
const moduleUrl = process.env.TORO_SQL_TEST_PG_MODULE;
if (!moduleUrl?.startsWith("file:")) throw Error("Pinned local pg QA module required");
const port = Number(process.env.TORO_SQL_TEST_PG_PORT ?? 5432);
if (!Number.isSafeInteger(port) || port < 1024 || port > 65535)
  throw Error("Invalid isolated PostgreSQL port");

type Result = { rows: Record<string, unknown>[]; rowCount: number };
type Client = {
  processID: number;
  connect(): Promise<void>;
  end(): Promise<void>;
  query(sql: string, values?: unknown[]): Promise<Result>;
};
const { Client: PgClient } = createRequire(import.meta.url)(fileURLToPath(moduleUrl)) as {
  Client: new (config: Record<string, unknown>) => Client;
};
type Args = Parameters<typeof routeEmployeeDale>;
type Writer = Parameters<typeof prepareEmployeeAction>[2];
type Claim = Parameters<Writer>[0];
const database = "toro_dale_qa_" + randomUUID().replaceAll("-", "");
const connection = {
  host: "127.0.0.1", port,
  user: process.env.TORO_SQL_TEST_PG_USER ?? "postgres",
  password: process.env.TORO_SQL_TEST_PG_PASSWORD,
  connectionTimeoutMillis: 5000,
};
const admin = new PgClient({ ...connection, database: "postgres" });
const clients = new Set<Client>();
const writerPids = new Set<number>();
let db: Client;
let created = false;
const operation = {
  caseId: "case-fixture", revision: "3", propertyId: "property-fixture",
  actionKey: "take", capabilityKey: "tasks.take", targetSystem: "fixture",
  idempotencyKey: "org-fixture:case-fixture:3:take",
};
const scope = {
  employeeId: "employee-fixture", userId: "user-fixture", identityId: "binding-fixture",
  subjectKey: "alexandra_reception", roleCode: "EMPLOYEE", roleProfile: "reception",
  propertyId: operation.propertyId, membershipActive: true, employmentCurrent: true,
};

async function open() {
  const client = new PgClient({ ...connection, database, application_name: database });
  await client.connect();
  clients.add(client);
  return client;
}
async function close(client: Client) {
  await client.end();
  clients.delete(client);
}
beforeAll(async () => {
  await admin.connect();
  await admin.query(`create database ${database}`);
  created = true;
  db = await open();
  await db.query(readFileSync(new URL("../../../tests/fixtures/dale-postgres.sql", import.meta.url), "utf8"));
});
afterAll(async () => {
  await Promise.all([...clients].map(close));
  if (created) await admin.query(`drop database ${database}`);
  await admin.end();
});
beforeEach(async () => {
  writerPids.clear();
  await db.query("truncate dale_qa.effects, dale_qa.receipts, dale_qa.cases, dale_qa.authority restart identity");
  await db.query("insert into dale_qa.authority values ($1,true)", [scope.employeeId]);
  await db.query("insert into dale_qa.cases values ($1,'org-fixture',$2,'3',$3,'take','tasks.take','fixture',$4)",
    [operation.caseId, scope.propertyId, scope.employeeId, operation.idempotencyKey]);
});

function argsFor(channel: "portal" | "whatsapp"): Args {
  const now = new Date().toISOString(), expiresAt = new Date(Date.now() + 3600000).toISOString();
  const subject = { kind: "person" as const, key: scope.subjectKey };
  const binding = {
    transport: channel, runtime: channel === "portal" ? "portal" as const : "openclaw" as const,
    channelAccountKey: channel, senderKeyDigest: (channel === "portal" ? "a" : "b").repeat(64),
  };
  const common = { organizationId: "org-fixture", propertyIds: [scope.propertyId], subject };
  return ["DALE", "direct", {
    request: { ...binding, now },
    records: [{ ...binding, ...common, bindingKey: channel, status: "verified", verifiedAt: now, expiresAt }],
    authority: { ...common, active: true, roleProfile: scope.roleProfile,
      allowedDataScopes: ["work_org"], capabilityIds: [operation.capabilityKey], peopleAssistantAuthorized: false },
    device: { deviceKey: "fixture", deviceStatus: "verified", deviceExpiresAt: expiresAt },
    pending: [{ ...operation, organizationId: common.organizationId, actorKey: subject.key,
      scope: "work_org", capability: operation.capabilityKey, assigned: true, revision: "3",
      currentRevision: "3", mode: "standard", received: false, expiresAt }],
  }, { ...scope }, async () => {
    const { rows } = await db.query("select active from dale_qa.authority where employee_id=$1", [scope.employeeId]);
    return { error: null, data: {
      status: rows[0]?.active === true ? "resolved" : "denied", org_id: common.organizationId,
      employee_id: scope.employeeId, user_id: scope.userId, identity_id: scope.identityId, role_codes: [scope.roleCode],
    } };
  }];
}

async function insert(client: Client, claim: Claim) {
  // The case lock and authority lock are held until commit, including the
  // fresh revision/assignment checks and insert/conflict readback.
  const { rows: cases } = await client.query("select * from dale_qa.cases where id=$1 for update", [claim.caseId]);
  const { rows: authorities } = await client.query("select active from dale_qa.authority where employee_id=$1 for share", [claim.employeeId]);
  const row = cases[0];
  if (!row || authorities[0]?.active !== true || row.org_id !== claim.organizationId ||
      row.property_id !== claim.propertyId || row.revision !== claim.revision ||
      row.employee_id !== claim.employeeId || row.action_key !== claim.actionKey ||
      row.capability_key !== claim.capabilityKey || row.target_system !== claim.targetSystem ||
      row.idempotency_key !== claim.idempotencyKey) throw Error("Fresh writer authority denied");
  const values = [claim.organizationId, claim.propertyId, claim.caseId, claim.revision,
    claim.employeeId, claim.actionKey, claim.capabilityKey, claim.targetSystem, claim.idempotencyKey];
  const result = await client.query(`insert into dale_qa.receipts
    (organization_id,property_id,case_id,revision,employee_id,action_key,capability_key,target_system,idempotency_key)
    values ($1,$2,$3,$4,$5,$6,$7,$8,$9) on conflict do nothing returning id`, values);
  if (result.rowCount === 1)
    await client.query("insert into dale_qa.effects values ($1)", [result.rows[0].id]);
  const { rows } = await client.query(`select organization_id as "organizationId", property_id as "propertyId",
    case_id as "caseId", revision, employee_id as "employeeId", action_key as "actionKey",
    capability_key as "capabilityKey", target_system as "targetSystem", idempotency_key as "idempotencyKey",
    status, to_char(verified_at at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') as "verifiedAt"
    from dale_qa.receipts where organization_id=$1 and case_id=$2 and revision=$3
    and target_system=$4 and action_key=$5`,
  [claim.organizationId, claim.caseId, claim.revision, claim.targetSystem, claim.actionKey]);
  return { inserted: result.rowCount === 1, receipt: rows[0] as Awaited<ReturnType<Writer>>["receipt"] };
}

function writer(options: { afterInsert?: () => Promise<void>; afterCommit?: () => void } = {}): Writer {
  return async claim => {
    const client = await open();
    writerPids.add(client.processID);
    let committed = false;
    try {
      await client.query("begin");
      await client.query("set local statement_timeout='10s'");
      const result = await insert(client, claim);
      await options.afterInsert?.();
      await client.query("commit");
      committed = true;
      options.afterCommit?.();
      return result;
    } catch (error) {
      if (!committed) await client.query("rollback");
      throw error;
    } finally { await close(client); }
  };
}
const request = (channel: "portal" | "whatsapp", write = writer()) =>
  prepareEmployeeAction(argsFor(channel), operation, write);
async function counts() {
  return (await db.query(`select (select count(*)::int from dale_qa.receipts) receipts,
    (select count(*)::int from dale_qa.effects) effects`)).rows[0];
}
async function waitForLock(expected = 1) {
  for (let i = 0; i < 500; i++) {
    const { rows } = await db.query(`select pid from pg_stat_activity
      where datname=$1 and application_name=$1 and wait_event_type='Lock'`, [database]);
    if (rows.length >= expected) return;
    await delay(10);
  }
  throw Error("No independent PostgreSQL writer reached the row lock");
}

it("100 concurrent Portal/WhatsApp deliveries admit exactly one fixture effect on independent PostgreSQL sessions", async () => {
  const blocker = await open();
  await blocker.query("begin");
  await blocker.query("select id from dale_qa.cases for update");
  const results = Promise.all(Array.from({ length: 100 }, (_, i) => request(i % 2 ? "portal" : "whatsapp")));
  try { await waitForLock(100); } finally { await blocker.query("commit"); await close(blocker); }
  const decisions = await results;
  expect(writerPids.size).toBe(100);
  expect(decisions.filter(r => r === "reserved")).toHaveLength(1);
  expect(decisions.filter(r => r === "pending")).toHaveLength(99);
  expect(await counts()).toEqual({ receipts: 1, effects: 1 });
}, 20000);

it("both channels read back the verified receipt without another fixture effect", async () => {
  expect(await request("portal")).toBe("reserved");
  await db.query("update dale_qa.receipts set status='succeeded',verified_at=clock_timestamp()-interval '1 second'");
  expect(await Promise.all([request("portal"), request("whatsapp")])).toEqual(["verified", "verified"]);
  expect(await counts()).toEqual({ receipts: 1, effects: 1 });
});

it("an unknown response after commit never retries and the other channel finds the pending receipt", async () => {
  let calls = 0;
  expect(await request("portal", writer({ afterCommit: () => { calls++; throw Error("response lost"); } }))).toBe("review");
  expect(calls).toBe(1);
  expect(await request("whatsapp")).toBe("pending");
  expect(await counts()).toEqual({ receipts: 1, effects: 1 });
});

it("a rolled-back first writer lets a waiting delivery reserve once without a phantom receipt", async () => {
  let release!: () => void;
  let entered!: () => void;
  const holding = new Promise<void>(resolve => { entered = resolve; });
  const gate = new Promise<void>(resolve => { release = resolve; });
  const first = request("portal", writer({ afterInsert: async () => { entered(); await gate; throw Error("rollback fixture"); } }));
  await holding;
  const second = request("whatsapp");
  try { await waitForLock(); } finally { release(); }
  expect(await Promise.all([first, second])).toEqual(["review", "reserved"]);
  expect(await counts()).toEqual({ receipts: 1, effects: 1 });
});

for (const update of [
  "update dale_qa.cases set revision='4'",
  "update dale_qa.cases set employee_id='other-fixture'",
  "update dale_qa.authority set active=false",
]) {
  it("fresh authority rejects a change committed while the writer waits: " + update, async () => {
    await db.query("insert into dale_qa.authority values ('other-fixture',true)");
    const blocker = await open();
    await blocker.query("begin");
    await blocker.query("select id from dale_qa.cases for update");
    const result = request("portal");
    try { await waitForLock(); await blocker.query(update); }
    finally { await blocker.query("commit"); await close(blocker); }
    expect(await result).toBe("review");
    expect(await counts()).toEqual({ receipts: 0, effects: 0 });
  });
}

it("a different supplied idempotency key cannot duplicate the same case/revision/action", async () => {
  expect(await request("portal")).toBe("reserved");
  const args = argsFor("whatsapp");
  Object.assign(args[2].pending[0], { idempotencyKey: "different-fixture" });
  expect(await prepareEmployeeAction(args, { ...operation, idempotencyKey: "different-fixture" }, writer())).toBe("review");
  expect(await counts()).toEqual({ receipts: 1, effects: 1 });
});
