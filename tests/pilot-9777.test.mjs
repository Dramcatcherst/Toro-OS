import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { after, before, test } from "node:test";

const runtime = process.env.TORO_SQL_TEST_PGLITE_MODULE;
if (!runtime?.startsWith("file:")) throw new Error("Local PostgreSQL QA runtime required.");
const { PGlite } = await import(runtime);
const db = await PGlite.create();

const sql = readFileSync(new URL("../docs/sql/TORO_9777_RECIBOS_PILOTO.sql", import.meta.url), "utf8")
  .replaceAll(":'org_id'", "$1").replaceAll(":'employee_id'", "$2").replaceAll(":'hasta'", "$3");
const org = "00000000-0000-4000-8000-000000000001";
const employee = "00000000-0000-4000-8000-000000000002";
const digest = value => createHash("sha256").update(value).digest("hex");
const proof = (input, output) => digest(JSON.stringify(["direct-submission-v1", input, output]));

async function report(scope = org) {
  const { rows } = await db.query(sql, [scope, employee, "2026-01-03T00:00Z"]);
  return rows[0];
}

before(async () => {
  await db.exec(`
    CREATE TABLE employee_channel_identities(id int, org_id uuid, employee_id uuid, channel text,
      connection_key text, subject_hash text, status text, revoked_at timestamptz,
      verified_at timestamptz, source_enrollment_id int);
    CREATE TABLE employee_channel_enrollments(id int, org_id uuid, employee_id uuid, channel text,
      connection_key text, status text, used_at timestamptz, cancelled_at timestamptz);
    CREATE TABLE employee_capability_grants(org_id uuid, employee_id uuid, capability_key text,
      mode text, status text, granted_at timestamptz, expires_at timestamptz);
    CREATE TABLE toro_9777_receipts(event_kind text, employee_subject_hash text, event_hash text,
      message_hash text, event_status text, event_detail text, event_at timestamptz, received_at timestamptz);
    INSERT INTO employee_channel_identities VALUES
      (1,'${org}','${employee}','whatsapp','9777','pilot','active',null,'2025-12-30',1);
    INSERT INTO employee_channel_enrollments VALUES
      (1,'${org}','${employee}','whatsapp','9777','used','2025-12-30',null);
    INSERT INTO employee_capability_grants VALUES
      ('${org}','${employee}','plaza.hotel.read','read','active','2026-01-01',null);`);
  const input = digest("in");
  for (const [key, subject, date] of [
    ["in", "pilot", "2026-01-02"], ["unanswered", "pilot", "2026-01-02"],
    ["late", "pilot", "2026-01-01"], ["other", "other", "2026-01-02"],
    ["future", "pilot", "2026-01-04"],
  ]) {
    await db.query(`INSERT INTO toro_9777_receipts VALUES
      ('inbound',$1,$2,$2,'RESPOND_PUBLIC','PUBLIC_LUNA',$3,'2026-01-02')`, [subject,digest(key),date]);
  }
  for (const key of ["first", "second", "unrelated"]) {
    const output = digest(key);
    await db.query(`INSERT INTO toro_9777_receipts VALUES
      ('outbound_status',null,$1,$2,'ACCEPTED','DIRECT_SUBMISSION',null,'2026-01-02'),
      ('outbound_status',null,null,$2,'DELIVERED',null,null,'2026-01-02'),
      ('outbound_status',null,null,$2,'DELIVERED',null,null,'2026-01-02'),
      ('outbound_status',null,null,$2,'READ',null,null,$3)`,
    [proof(key === "unrelated" ? digest("other") : input, output), output,
      key === "second" ? "2026-01-04" : "2026-01-02"]);
  }
});
after(() => db.close());

test("separa entradas y envíos por comprobante, sin inferir por hora o duplicar estados", async () => {
  assert.deepEqual(await report(), {
    vinculo_unico: true, entradas: 2, entradas_con_respuesta: 1,
    envios_aceptados: 2, envios_entregados: 2, envios_leidos: 1,
  });
});

test("excluye otra organización, ambigüedad, revocación, otro canal y permisos vencidos", async () => {
  assert.equal((await report(employee)).entradas, 0);
  for (const change of [
    "UPDATE employee_channel_identities SET revoked_at='2026-01-02'",
    "UPDATE employee_channel_enrollments SET connection_key='4004'",
    "UPDATE employee_channel_enrollments SET used_at=null",
    "UPDATE employee_capability_grants SET expires_at='2026-01-03'",
    "UPDATE employee_capability_grants SET mode='write'",
    "INSERT INTO employee_channel_identities SELECT 2,employee_id,org_id,channel,connection_key,subject_hash,status,revoked_at,verified_at,1 FROM employee_channel_identities",
  ]) {
    await db.exec("BEGIN; " + change);
    try {
      const row = await report();
      assert.equal(row.vinculo_unico, false, change);
      assert.equal(row.entradas, 0, change);
    } finally {
      await db.exec("ROLLBACK");
    }
  }
});

test("contrasta la ficha pública y el recibo sintético sin permitir datos de dirección", async () => {
  const { verifyRoom } = await import("../scripts/verify-9777-room.mjs");
  const query = readFileSync(new URL("../docs/sql/TORO_9777_FICHA_PILOTO.sql", import.meta.url), "utf8")
    .replaceAll(":'org_id'", "$1").replaceAll(":'property_id'", "$2").replaceAll(":'habitacion'", "$3");
  const property = "00000000-0000-4000-8000-000000000003";
  await db.exec(`
    CREATE SCHEMA core;
    CREATE SCHEMA private;
    CREATE TABLE core.rooms(org_id uuid, property_id uuid, room_key text, max_capacity int,
      last_reviewed date, active boolean, verified_status text, public_visibility boolean, ai_permission text);
    INSERT INTO core.rooms VALUES
      ('${org}','${property}','DC-ROOM-7',3,'2025-12-10',true,'verified',true,'Guest Facing');
    CREATE FUNCTION private.toro_stay_ficha_projection_v1(uuid,uuid,text,text)
    RETURNS jsonb LANGUAGE sql STABLE AS $$
      SELECT jsonb_build_object('estado','encontrada','tipo','habitacion','identidad',$3,
        'capacidad',3,'revision','2025-12-10') WHERE $4='publico' AND $1='${org}' AND $2='${property}'
    $$;`);
  const lookup = async number => (await db.query(query,[org,property,number])).rows.map(row => ({
    ...row, revision: row.revision.toISOString().slice(0,10), corte: row.corte.toISOString(),
  }));
  const directSubmissionReceipt = async ({ hash }, { wamid }) => ({
    event_kind: "outbound_status", event_status: "ACCEPTED", event_detail: "DIRECT_SUBMISSION",
    message_hash: digest(wamid), event_hash: proof(hash, digest(wamid)),
  });
  const simulate = (types = ["rooms"]) => async args => {
    assert.equal(args.staffScope, "reception");
    assert.equal(args.owner || args.staffFull, false);
    const tools = [{ name: "lookup", parameters: { properties: { consultas: {
      items: { properties: { tipo: { enum: types } } },
    } } } }];
    const call = async input => (await (await args.request("", {
      body: JSON.stringify({ input, tools }),
    })).json()).output[0];
    const first = await call([{ role: "user", content: args.text }]);
    const result = await args.readHotel(JSON.parse(first.arguments));
    const second = await call([{ type: "function_call_output", call_id: first.call_id,
      output: JSON.stringify(result.resultados) }]);
    return second.content[0].text;
  };
  const options = { room: 7, lookup, directResponse: simulate(), directSubmissionReceipt };
  const summary = await verifyRoom(options);
  assert.equal(summary.recibo, "sintético");
  assert.equal(summary.revision, "2025-12-10");
  await assert.rejects(verifyRoom({ ...options, directResponse: simulate(["rooms","payments"]) }), /alcance/);
  await assert.rejects(verifyRoom({ ...options, directResponse: async args =>
    (await simulate()(args)).replace("3.", "4.") }), /respuesta/);
  await assert.rejects(verifyRoom({ ...options, directSubmissionReceipt: (_, result) =>
    directSubmissionReceipt({ hash: digest("otro") }, result) }), /recibo/);
  for (const [change, reason] of [
    ["public_visibility=false", /fuente/], ["active=false", /fuente/],
    ["verified_status='pending'", /fuente/], ["ai_permission='internal'", /fuente/],
    ["max_capacity=5", /capacidad/], ["last_reviewed='2025-12-11'", /revision/],
    ["property_id=null", /fuente/], ["org_id=null", /fuente/],
  ]) {
    await db.exec("BEGIN; UPDATE core.rooms SET " + change);
    try {
      await assert.rejects(verifyRoom(options), reason);
    } finally {
      await db.exec("ROLLBACK");
    }
  }
  await db.exec("INSERT INTO core.rooms SELECT * FROM core.rooms");
  await assert.rejects(verifyRoom(options), /fuente/);
});

test("captura en lectura y concilia tras perder el estado temporal del turno", async () => {
  const { traceTable, instrumentFixture } = await import("./pilot-9777-trace.mjs");
  const local = await PGlite.create();
  const body = `
    DECLARE outq jsonb:=p->'resultados'; staff_read boolean:=true; staff_full boolean:=false;
      scope_name text:='public'; state text:='accepted';
    BEGIN
      IF outq IS NOT NULL THEN
        return jsonb_build_object('state','reserved','resultados',outq)::text;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM accepted WHERE receipt=encode(sha256(convert_to(
        '["direct-submission-v1","'||h||'","'||(proofs->>0)||'"]','UTF8')),'hex')) THEN RETURN NULL; END IF;
      return case when state='accepted' then 'stored' else 'finished' end;
    END`;
  assert.throws(() => instrumentFixture(body + body), /captura/);
  assert.throws(() => instrumentFixture(""), /captura/);
  try {
    await local.exec(`${traceTable};
      CREATE TEMP TABLE accepted(receipt text);
      CREATE SCHEMA core;
      CREATE TABLE core.rooms(org_id uuid,property_id uuid,active boolean,public_visibility boolean,
        verified_status text,ai_permission text,room_key text,last_reviewed date,max_capacity int);
      INSERT INTO core.rooms VALUES
        ('${org}','${employee}',true,true,'verified','Guest Facing','DC-ROOM-7','2025-12-10',3);
      CREATE FUNCTION fixture(h text,org uuid,prop uuid,staff_scope text,slot jsonb,p jsonb,
        proofs jsonb,answer_text text) RETURNS text LANGUAGE plpgsql AS $fn$${instrumentFixture(body)}$fn$;`);
    const fact = { estado:"encontrada",tipo:"habitacion",identidad:"DC-ROOM-7",revision:"2025-12-10",capacidad:3 };
    const consulta = { tipo:"rooms",filtro:"7" };
    const invoke = async (id, scope, rounds, result, answer = null, organization = org, property = employee) => {
      const h = digest(id);
      const payload = result ? { consultas:[consulta],resultados:[{ consulta,resultado:result }] } : {};
      return (await local.query("SELECT fixture($1,$2,$3,$4,$5,$6,$7,$8) AS value", [
        h,organization,property,scope,JSON.stringify({read_hash:h,rounds}),JSON.stringify(payload),
        JSON.stringify([digest("reply-"+id)]),answer,
      ])).rows[0].value;
    };
    const valid = JSON.stringify(fact);
    for (const id of ["good","wrong","repeat","unproved"]) {
      await invoke(id,"reception",1,valid);
      if (id !== "unproved") await local.query("INSERT INTO accepted VALUES($1)",
        [proof(digest(id),digest("reply-"+id))]);
    }
    await invoke("repeat","reception",2,valid);
    await invoke("private","full",1,valid);
    await invoke("truncated","reception",1,valid.slice(0,12));
    await invoke("bad","reception",1,JSON.stringify({...fact,capacidad:4}));
    for (const [organization, property] of [[employee,employee], [org,org]]) {
      await invoke("good",null,null,null,"Otro ámbito",organization,property);
      assert.equal((await local.query("SELECT count(*) FROM pilot_trace WHERE matched IS NOT NULL")).rows[0].count, 0);
    }
    for (const id of ["good","wrong","unproved"]) {
      const state = await invoke(id,null,null,null,
        id === "wrong" ? "Otro valor" : "Capacidad: 3. Revisión: 2025-12-10.");
      assert.equal(state, id === "unproved" ? null : "stored");
    }
    const { rows } = await local.query(`SELECT scope_used, matched, outbound IS NOT NULL AS linked
      FROM pilot_trace ORDER BY matched DESC NULLS LAST`);
    assert.deepEqual(rows, [
      { scope_used:"reception",matched:true,linked:true },
      { scope_used:"reception",matched:false,linked:true },
      { scope_used:"reception",matched:null,linked:false },
    ]);
  } finally {
    await local.close();
  }
});
