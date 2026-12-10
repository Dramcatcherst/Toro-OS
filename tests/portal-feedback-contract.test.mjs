import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, test } from "node:test";

const runtime = process.env.TORO_SQL_TEST_PGLITE_MODULE;
if (!runtime?.startsWith("file:")) throw new Error("Pinned local PGlite QA runtime required.");
const { PGlite } = await import(runtime);
const db = new PGlite();
const migration = readFileSync(new URL("../supabase/migrations/20261209032938_portal_feedback_v1.sql", import.meta.url), "utf8");
const rollback = readFileSync(new URL("../supabase/drafts/20261209_portal_feedback_v1_rollback.sql", import.meta.url), "utf8");

const hotel = "11111111-1111-4111-8111-111111111111";
const otherOrg = "22222222-2222-4222-8222-222222222222";
const author = "a1111111-1111-4111-8111-111111111111";
const manager = "b2222222-2222-4222-8222-222222222222";
const other = "c3333333-3333-4333-8333-333333333333";
const colleague = "d4444444-4444-4444-8444-444444444444";
const entry = "55555555-5555-4555-8555-555555555555";
const suggestion = "Recordatorio de cambio de turno";
const reply = "Se incorporó al relevo";

const call = async (org, intent, id = null, at = null, kind = null, message = null) =>
  (await db.query("select public.toro_portal_feedback_v1($1,$2,$3,$4,$5,$6) as value", [org, intent, id, at, kind, message])).rows[0].value;

async function asUser(user, role = "authenticated", sessionAllowed = "true") {
  await db.exec(`reset role; set role ${role}`);
  await db.query("select set_config('qa.actor',$1,false), set_config('qa.session',$2,false)", [user, sessionAllowed]);
}

before(async () => {
  await db.exec(`create schema private; create schema auth;
    create role anon; create role authenticated;
    grant usage on schema private to authenticated;
    create table public.employees (id uuid primary key, org_id uuid, user_id uuid, deleted_at timestamptz);
    create table public.employee_feedback (id uuid primary key, org_id uuid not null,
      employee_id uuid references public.employees(id), feedback_type text not null, message text,
      status text not null default 'new', context jsonb not null default '{}', media_refs jsonb not null default '[]',
      created_at timestamptz not null default now(), resolved_at timestamptz);
    alter table public.employee_feedback enable row level security;
    create function auth.uid() returns uuid language sql as $$select current_setting('qa.actor',true)::uuid$$;
    create function auth.jwt() returns jsonb language sql as $$select '{}'::jsonb$$;
    create function public.enforce_user_session(text,text) returns jsonb language sql as $$
      select jsonb_build_object('allowed', current_setting('qa.session',true) = 'true')$$;
    create table private.membership (actor uuid, org uuid, role text);
    create function private.has_org_role(target uuid, roles text[]) returns boolean language sql as $$
      select exists (select 1 from private.membership where actor=auth.uid() and org=target and role=any(roles))$$;`);
  await db.query("insert into private.membership values ($1,$2,'EMPLEADO'),($3,$2,'GERENCIA'),($4,$5,'ADMIN'),($6,$2,'EMPLEADO')",
    [author, hotel, manager, other, otherOrg, colleague]);
  await db.exec(migration);
});

after(() => db.close());

test("author, manager and organization visibility stay scoped across idempotent submissions and replies", async () => {
  await asUser(author);
  await assert.rejects(() => call(hotel, "submit", entry, null, "idea", " \n\t "), { code: "22023" });
  const posted = await call(hotel, "submit", entry, null, "idea", `\n ${suggestion}\t `);
  assert.equal(posted.message, suggestion);
  assert.deepEqual(await call(hotel, "submit", entry, null, "idea", suggestion), posted);
  await assert.rejects(() => call(hotel, "submit", entry, null, "idea", "Cambio"), { code: "23505" });
  await assert.rejects(() => db.exec("select message from public.employee_feedback"), { code: "42501" });
  await assert.rejects(() => call(hotel, "team"), { code: "42501" });
  await assert.rejects(() => call(hotel, "resolve", entry, null, null, reply), { code: "42501" });

  await asUser(colleague);
  assert.deepEqual(await call(hotel, "mine"), []);
  await assert.rejects(() => call(hotel, "submit", entry, null, "idea", suggestion), { code: "42501" });

  await asUser(other);
  assert.deepEqual(await call(otherOrg, "team"), []);
  await assert.rejects(() => call(hotel, "team"), { code: "42501" });
  await assert.rejects(() => call(otherOrg, "resolve", entry, null, null, reply), { code: "42501" });

  await asUser(manager);
  assert.deepEqual(await call(hotel, "team"), [posted]);
  const resolved = await call(hotel, "resolve", entry, null, null, reply);
  assert.equal(resolved.reply, reply);
  assert.ok(resolved.resolvedAt);
  assert.deepEqual(await call(hotel, "resolve", entry, null, null, reply), resolved);
  await assert.rejects(() => call(hotel, "resolve", entry, null, null, "Distinta"), { code: "23505" });
  assert.deepEqual(await call(hotel, "team"), []);

  await asUser(author);
  assert.deepEqual(await call(hotel, "mine"), [resolved]);
  assert.deepEqual(await call(hotel, "mine", entry, posted.createdAt), []);
  assert.equal(Object.hasOwn(resolved, "context"), false);
});

test("denies revoked sessions and anonymous calls; rollback retains saved records", async () => {
  await asUser(manager, "authenticated", "false");
  await assert.rejects(() => call(hotel, "team"), { code: "42501" });
  await asUser(manager, "anon");
  await assert.rejects(() => call(hotel, "team"), { code: "42501" });
  await db.exec("reset role");
  await db.exec(rollback);
  const result = await db.query("select message,status,context->>'reply' as reply from public.employee_feedback where id=$1", [entry]);
  assert.deepEqual(result.rows, [{ message: suggestion, status: "resolved", reply }]);
  assert.equal((await db.query("select to_regprocedure('public.toro_portal_feedback_v1(uuid,text,uuid,timestamptz,text,text)') as fn")).rows[0].fn, null);
});
