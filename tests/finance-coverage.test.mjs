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

const documentQuery = () => db.query(control("DOCUMENTOS"), [org, hotel]);
test("scope and key collisions take precedence over an existing PDF link", async () => {
  await db.exec(`CREATE SCHEMA integrations;
    CREATE TABLE integrations.document_manifest (
      id int primary key, org_id uuid, property_id uuid, source_system text, document_type text,
      legal_entity_label text, filename text, source_modified_at timestamptz, content_sha256 text, metadata jsonb
    )`);
  assert.deepEqual((await documentQuery()).rows, []);
  const key = i => String(i).padStart(50, "0");
  async function add(id, kind, details, extra = {}, entity = "test", site = hotel, tenant = org) {
    const pdf = kind === "pdf";
    const archive = pdf ? { source_original_pdf_sha256: id.toString(16).padStart(64, "0"),
      fiscal_keys: details } : { document_key: details, ownership_verified: true };
    const metadata = { alltime_accounting_archive_v1: archive, ...extra };
    await db.query(`INSERT INTO integrations.document_manifest
      VALUES ($1,$2,$3,'toro_accounting_archive_index',$4,$5,$6,null,null,$7)`,
      [id, tenant, site, pdf ? "pdf_document_index" : "fiscal_xml_index", entity,
        pdf ? (id % 2 ? "Report.pdf" : " report.PDF ") : "item-" + id, JSON.stringify(metadata)]);
  }
  const link = id => ({ plaza_fiscal_index_link_v1: {
    relation: "unique_fiscal_key_index_only", xml_manifest_id: String(id) } });
  await add(1, "xml", key(1));
  await add(2, "pdf", [key(1)], link(1));
  await add(3, "xml", key(1), {}, "test", other);
  await add(4, "xml", key(1), {}, "test", hotel, other);
  const read = async () => (await documentQuery()).rows[0];
  const initial = await read();
  assert.equal(Number(initial.registros), 2);
  assert.equal(Number(initial.con_huella_principal), 0);
  assert.equal(Number(initial.pdf_huella_origen_unica), 1);
  assert.deepEqual(initial.revision_pdf, { enlace_cotejado: 1 });
  await add(5, "pdf", [key(1), key(2)], {}, "another");
  const shared = await read();
  assert.equal(Number(shared.nombres_entre_entidades), 1);
  assert.deepEqual(shared.revision_pdf, { clave_compartida: 1, varias_claves: 1 });
  await add(6, "pdf", [key(3)], link(3));
  await add(7, "pdf", []);
  await add(8, "pdf", "unexpected");
  await add(9, "pdf", ["short"]);
  await add(10, "xml", key(4));
  await add(11, "pdf", [key(4)], link(1));
  await add(12, "xml", key(5));
  await add(13, "pdf", [key(5)], link(12), "another");
  await add(14, "xml", key(6));
  await add(15, "xml", key(6));
  await add(16, "pdf", [key(6)], link(14));
  await add(17, "xml", key(7), { alltime_accounting_archive_v1: {
    ownership_verified: "true", document_key: key(7) } });
  await add(18, "pdf", [key(7)], link(17));
  await add(19, "xml", key(8));
  await add(20, "pdf", [key(8)]);
  await add(21, "xml", key(9));
  await add(22, "pdf", [key(9)], { ...link(21), alltime_accounting_archive_v1: {
    source_original_pdf_sha256: "invalid", fiscal_keys: [key(9)] } });
  const result = await read();
  assert.deepEqual(result.revision_pdf, {
    clave_compartida: 1, varias_claves: 1, sin_xml: 1, sin_clave: 1, estructura_desconocida: 1,
    clave_invalida: 1, revisar_enlace: 1, revisar_entidad: 1, xml_ambiguo: 1,
    titular_pendiente: 1, sin_enlace: 1, revisar_huella: 1 });
  assert.equal(Object.values(result.revision_pdf).reduce((a, b) => a + b, 0), Number(result.pdf_indexados));
  assert.equal(JSON.stringify(result).includes("Report.pdf"), false);
  assert.equal(JSON.stringify(result).includes(key(1)), false);

  const cr = (issuer, serial = 1, suffix = 1, prefix = "506") =>
    prefix + "010126" + String(issuer).padStart(12, "0") +
    String(serial).padStart(20, "0") + String(suffix).padStart(9, "0");
  const collisions = row => Number(row.pdf_sin_xml_con_consecutivo_de_otro_emisor);
  await add(23, "pdf", [cr(1)]);
  await add(24, "xml", cr(1, 1, 2)); // same issuer, different full key
  await add(25, "xml", cr(2, 2));
  await add(26, "xml", cr(2), {}, "test", other);
  await add(27, "xml", cr(2), {}, "test", hotel, other);
  await add(28, "xml", cr(2, 1, 1, "000"));
  assert.equal(collisions(await read()), 0);
  await add(29, "xml", cr(2));
  await add(30, "xml", cr(3));
  await add(31, "pdf", [cr(4, 1, 1, "000")]);
  const flagged = await read();
  assert.equal(collisions(flagged), 1);
  assert.equal(flagged.revision_pdf.sin_xml, result.revision_pdf.sin_xml + 2);
  assert.equal(JSON.stringify(flagged).includes(cr(1)), false);
  await add(32, "xml", cr(1));
  const recovered = await read();
  assert.equal(collisions(recovered), 0);
  assert.equal(recovered.revision_pdf.sin_enlace, result.revision_pdf.sin_enlace + 1);
  await add(33, "pdf", [cr(4, 2)]);
  assert.equal(collisions(await read()), 1);
});
