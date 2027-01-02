import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, test } from "node:test";

const runtime = process.env.TORO_SQL_TEST_PGLITE_MODULE;
if (!runtime?.startsWith("file:")) throw new Error("Local PostgreSQL QA runtime required.");
const { PGlite } = await import(runtime);
const db = await PGlite.create();
function control(key) {
  return readFileSync(new URL("../docs/sql/TORO_COBERTURA_" + key + ".sql", import.meta.url), "utf8")
    .replaceAll(":'org_id'", "$1").replaceAll(":'property_id'", "$2")
    .replaceAll(":'desde'", "$3").replaceAll(":'hasta'", "$4");
}
const org = "00000000-0000-4000-8000-000000000001";
const hotel = "00000000-0000-4000-8000-000000000002";
const other = "00000000-0000-4000-8000-000000000003";
const statements = async (property = "SOLO_ORGANIZACION") =>
  (await db.query(control("EXTRACTOS"), [org, property])).rows;
const days = async (property = hotel, end = "2026-03-04") =>
  (await db.query(control("CIERRES"), [org, property, "2026-03-01", end])).rows;

before(async () => db.exec(`
  CREATE SCHEMA finance;
  CREATE TABLE finance.bank_accounts (id int primary key, org_id uuid, property_id uuid, currency text, status text);
  CREATE TABLE finance.bank_statements (id int primary key, org_id uuid, property_id uuid, account_id int,
    currency text, cutoff_date date, reconciliation_status text, transaction_count int, debit_count int,
    credit_count int, opening_balance numeric, closing_balance numeric, debit_total numeric, credit_total numeric);
  CREATE TABLE finance.bank_transactions (org_id uuid, property_id uuid, account_id int, statement_id int,
    currency text, direction text, amount numeric, signed_amount numeric, classification_status text);
  INSERT INTO finance.bank_accounts SELECT n,'${org}',null,'USD','active' FROM generate_series(1,11) n;
  INSERT INTO finance.bank_statements SELECT n,'${org}',null,n,'USD','2026-03-31','verified',1,0,1,20,30,0,10
    FROM generate_series(1,10) n;
  INSERT INTO finance.bank_transactions SELECT '${org}',null,n,n,'USD','credit',10,10,'needs_review'
    FROM generate_series(1,9) n;
  UPDATE finance.bank_statements SET debit_count=1, credit_count=2, debit_total=10,credit_total=20 WHERE id=2;
  UPDATE finance.bank_transactions SET signed_amount=-10 WHERE account_id=3;
  UPDATE finance.bank_transactions SET classification_status='duplicate_exact_source_row' WHERE account_id=4;
  UPDATE finance.bank_transactions SET property_id='${hotel}' WHERE account_id=5;
  UPDATE finance.bank_transactions SET currency='CRC' WHERE account_id=6;
  UPDATE finance.bank_transactions SET org_id='${other}' WHERE account_id=7;
  UPDATE finance.bank_statements SET closing_balance=null WHERE id=8;
  INSERT INTO finance.bank_statements SELECT 12,org_id,property_id,account_id,currency,cutoff_date,
    reconciliation_status,transaction_count,debit_count,credit_count,opening_balance,closing_balance,
    debit_total,credit_total FROM finance.bank_statements WHERE id=9;
  UPDATE finance.bank_statements SET transaction_count=0,credit_count=0,credit_total=0,closing_balance=20 WHERE id=10;
  CREATE TABLE finance.daily_close_runs (id int primary key, org_id uuid, property_id uuid, close_date date,
    close_status text, kross_finalize_status text, cash_status text, receipts_status text,
    alegra_status text, source_cutoff timestamptz);
  CREATE TABLE finance.daily_close_items (id int primary key, close_run_id int);
  INSERT INTO finance.daily_close_runs (id,org_id,property_id,close_date,close_status)
    VALUES (1,'${org}','${hotel}','2026-03-01','OPEN'),
           (2,'${org}','${other}','2026-03-02','OPEN'),
           (3,'${other}','${hotel}','2026-03-02','OPEN'),
           (4,'${org}','${hotel}','2026-03-03','OPEN'),
           (5,'${org}','${hotel}','2026-03-03','OPEN'),
           (6,'${org}','${hotel}','2026-03-04','CLOSED');
  INSERT INTO finance.daily_close_items VALUES(1,1),(2,1),(3,2);
`));
after(() => db.close());

test("headlines and net values can balance while both debit and credit detail are missing", async () => {
  const rows = await statements();
  const row = rows.find(r => r.cuenta === 2);
  assert.equal(row.cuadra_cabecera, true);
  assert.equal(row.filas_registradas, row.filas_visibles);
  assert.equal(row.control, "revisar_detalle");
  assert.equal(Number(row.delta_creditos), 1);
  assert.equal(Number(row.delta_debitos), 1);
});

test("separates properties, organizations and currencies even with identical statement references", async () => {
  const rows = await statements();
  for (const account of [5,6,7]) {
    const r = rows.find(r => r.cuenta === account && r.divisa === "USD");
    assert.equal(Number(r.filas_visibles), 0);
    assert.equal(r.control, "revisar_detalle");
  }
  assert.equal(rows.find(r => r.divisa === "CRC").control, "detalle_sin_extracto_en_ambito");
  const scoped = await statements(hotel);
  assert.equal(scoped.length, 1);
  assert.equal(scoped[0].control, "detalle_sin_extracto_en_ambito");
  assert.equal(scoped[0].estado_cuenta, null);
});

test("distinguishes zero activity, missing support, duplicate rows and invalid signs", async () => {
  const rows = await statements();
  for (const [account, status] of [
    [1,"aritmetica_consistente"], [3,"revisar_signo_o_campos"], [4,"verificar_duplicados"],
    [8,"revisar_cabecera"], [9,"revisar_corte"], [10,"aritmetica_consistente"], [11,"cuenta_sin_extracto_visible"],
  ]) assert.equal(rows.find(r => r.cuenta === account).control, status);
  assert.equal(rows.filter(r => r.control === "revisar_corte").length, 2);
});

test("counts each day once, preserves missing days and never treats items as additional closes", async () => {
  const rows = await days();
  assert.deepEqual(rows.map(r => r.control), ["abierto","sin_cierre_visible","varios_cierres","falta_soporte"]);
  assert.equal(Number(rows[0].partidas), 2);
  assert.equal(rows[1].partidas, null);
  assert.equal(Number(rows[2].cierres), 2);
});

test("unknown properties and invalid or oversized windows produce no report", async () => {
  assert.deepEqual(await days(org), []);
  assert.deepEqual(await days(hotel, "2026-02-28"), []);
  assert.deepEqual(await days(hotel, "2028-01-01"), []);
});
