import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { after, before, test } from "node:test";
import { Client, connection } from "./isolated-postgres.mjs";
import { fixtureSql } from "./pilot-9777-trace.mjs";

const database = "toro_pilot_qa_" + randomUUID().replaceAll("-", "");
const admin = new Client({ ...connection, database: "postgres" });
const reader = new Client({ ...connection, database });
const closer = new Client({ ...connection, database });
const org = randomUUID();
const property = randomUUID();
const digest = value => createHash("sha256").update(value).digest("hex");
const answer = "Capacidad: 3. Revisión: 2025-12-10.";
const consulta = { tipo: "rooms", filtro: "7" };
const resultado = JSON.stringify({
  estado: "encontrada", tipo: "habitacion", identidad: "DC-ROOM-7", revision: "2025-12-10", capacidad: 3,
});
const payload = { consultas: [consulta], resultados: [{ consulta, resultado }] };

before(async () => {
  await admin.connect();
  await admin.query(`CREATE DATABASE ${database}`);
  await reader.connect();
  await closer.connect();
  assert.notEqual(reader.processID, closer.processID);
  await reader.query(fixtureSql(org, property));
});

after(async () => {
  await Promise.all([reader.end(), closer.end()]);
  await admin.query(`DROP DATABASE IF EXISTS ${database}`);
  await admin.end();
});

async function capture(id) {
  await reader.query("SELECT fixture($1,$2,$3,'reception',$4,$5,NULL,NULL)",
    [id, org, property, { read_hash: id, rounds: 1 }, payload]);
}

async function accept(id, output) {
  await closer.query("INSERT INTO accepted VALUES ($1)",
    [digest(JSON.stringify(["direct-submission-v1", id, output]))]);
}

async function finish(id, output, text = answer, client = closer) {
  await client.query("SELECT fixture($1,$2,$3,NULL,NULL,'{}',$4,$5)",
    [id, org, property, JSON.stringify([output]), text]);
}

async function trace(id) {
  return (await closer.query(
    "SELECT outbound, matched, invalidated, read_at FROM pilot_trace WHERE inbound=$1", [id]
  )).rows[0];
}

test("solo concilia una lectura confirmada con su propio comprobante entre sesiones", async () => {
  const id = digest("read");
  const output = digest("reply");
  await accept(id, output);
  await reader.query("BEGIN");
  try {
    await capture(id);
    assert.equal(await trace(id), undefined);
  } finally {
    await reader.query("COMMIT");
  }
  await finish(id, digest("other"));
  assert.equal((await trace(id)).outbound, null);
  await finish(id, output);
  const linked = await trace(id);
  assert.equal(linked.matched, true);
  assert.equal(linked.outbound, output);
  await capture(id);
  await finish(id, output, "respuesta posterior");
  assert.deepEqual(await trace(id), linked);
});

test("un cierre concurrente conserva una sola pareja de respuesta y comprobante", async () => {
  const id = digest("race");
  const a = digest("a");
  const b = digest("b");
  await capture(id);
  await accept(id, a);
  await accept(id, b);
  await reader.query("BEGIN");
  let competing;
  try {
    await finish(id, a, answer, reader);
    competing = finish(id, b, "otra");
    let blocked = false;
    for (let attempt = 0; attempt < 100 && !blocked; attempt++) {
      const { rows } = await reader.query(
        "SELECT pg_backend_pid() = ANY(pg_blocking_pids($1)) AS blocked", [closer.processID]);
      blocked = rows[0].blocked;
      if (!blocked) await delay(10);
    }
    assert.ok(blocked, "el segundo cierre debe esperar al primero");
  } finally {
    await reader.query("COMMIT");
    await competing;
  }
  const linked = await trace(id);
  assert.equal(linked.outbound, a);
  assert.equal(linked.matched, true);
});

test("rechaza lecturas vencidas o futuras y repetirlas no renueva la evidencia", async () => {
  for (const offset of [-300, 60]) {
    const id = digest("time" + offset);
    const output = digest("reply" + offset);
    await capture(id);
    await accept(id, output);
    await reader.query("UPDATE pilot_trace SET read_at=clock_timestamp()+$2*interval '1 second' WHERE inbound=$1",
      [id, offset]);
    const original = await trace(id);
    await finish(id, output);
    assert.equal(original.outbound, null);
    assert.deepEqual(await trace(id), original);
    await capture(id);
    await finish(id, output);
    assert.deepEqual(await trace(id), { ...original, invalidated: true });
  }
});
