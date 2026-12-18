import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import test from "node:test";

// Executes the real SQL in an isolated, disposable PostgreSQL engine. The module
// must be provisioned by the caller/CI; this test never installs or contacts a DB.
const modulePath = process.env.TORO_SQL_TEST_PGLITE_MODULE;
if (!modulePath) throw new Error("Set TORO_SQL_TEST_PGLITE_MODULE to the installed PGlite module.");
const { PGlite } = await import(modulePath.startsWith("file:") ? modulePath : pathToFileURL(modulePath).href);
const draftUrl = new URL("../supabase/drafts/20261210_toro_mcp_token_resource_hook_v1.sql", import.meta.url);
const clientId = "11111111-1111-4111-8111-111111111111";
const otherClientId = "22222222-2222-4222-8222-222222222222";
const resource = "https://mcp.synthetic.invalid/api/mcp";
const functionName = "public.toro_mcp_token_resource_hook_v1(jsonb)";

async function database() {
  const db = new PGlite();
  await db.exec("create role supabase_auth_admin; create role anon; create role authenticated; create role service_role;");
  return db;
}

function populate(sql, client = clientId, url = resource) {
  const literal = value => value === null ? "null" : "'" + value.replaceAll("'", "''") + "'";
  return sql
    .replace("approved_oauth_client_id text := null;", "approved_oauth_client_id text := " + literal(client) + ";")
    .replace("approved_mcp_resource_url text := null;", "approved_mcp_resource_url text := " + literal(url) + ";");
}

function eventFor(client = clientId, method = "oauth_provider/authorization_code") {
  const claims = {
    iss: "https://supabase.synthetic.invalid/auth/v1",
    aud: "authenticated",
    exp: 2000003600,
    iat: 2000000000,
    sub: "33333333-3333-4333-8333-333333333333",
    role: "authenticated",
    aal: "aal1",
    session_id: "44444444-4444-4444-8444-444444444444",
    email: "",
    phone: "",
    is_anonymous: false,
    amr: [{ method: "password", timestamp: 2000000000 }],
    app_metadata: { retained: true },
    user_metadata: { preference: "synthetic" },
    scope: "openid email",
  };
  if (client !== undefined) claims.client_id = client;
  return { user_id: claims.sub, claims, authentication_method: method, metadata: { synthetic: true } };
}

async function invoke(db, event, role = "supabase_auth_admin") {
  // role comes only from literals in this test; no user-supplied identifier.
  await db.exec("set role " + role);
  try {
    const result = await db.query("select public.toro_mcp_token_resource_hook_v1($1::jsonb) as result", [JSON.stringify(event)]);
    return result.rows[0].result;
  } finally {
    await db.exec("reset role");
  }
}

test("draft aborts before creation until exact reviewed client and resource exist", async () => {
  const sql = await readFile(draftUrl, "utf8");
  const db = await database();
  try {
    for (const [client, url] of [[null, null], [clientId, null], [null, resource], ["not-a-client-id", resource], [clientId, "http://mcp.synthetic.invalid/api/mcp"], [clientId, resource + "?token=synthetic"], [clientId, "https://user:synthetic@mcp.synthetic.invalid/api/mcp"]]) {
      await assert.rejects(db.exec(populate(sql, client, url)), /reviewed|registered|HTTPS/);
      await db.exec("rollback");
      const { rows } = await db.query("select to_regprocedure($1) as installed", [functionName]);
      assert.equal(rows[0].installed, null);
    }
  } finally { await db.close(); }
});

test("hook changes only the exact TORO OAuth client's audience and preserves all other claims", async t => {
  const sql = await readFile(draftUrl, "utf8");
  const db = await database();
  try {
    await db.exec(populate(sql));
    await t.test("authorization code uses claims.client_id and returns a string resource audience", async () => {
      const event = eventFor();
      const result = await invoke(db, event);
      assert.deepEqual(result, { claims: { ...event.claims, aud: resource } });
      assert.equal(typeof result.claims.aud, "string");
      assert.equal(event.claims.aud, "authenticated");
    });
    await t.test("refresh retains the TORO resource binding", async () => {
      const event = eventFor(clientId, "token_refresh");
      assert.deepEqual(await invoke(db, event), { claims: { ...event.claims, aud: resource } });
    });
    await t.test("existing audience arrays are replaced by only the approved resource", async () => {
      const event = eventFor();
      event.claims.aud = ["authenticated", "https://other.synthetic.invalid/api"];
      assert.deepEqual(await invoke(db, event), { claims: { ...event.claims, aud: resource } });
    });
    await t.test("another OAuth client's claims remain deeply unchanged", async () => {
      const event = eventFor(otherClientId);
      assert.deepEqual(await invoke(db, event), { claims: event.claims });
    });
    await t.test("events without client_id remain unchanged across regular and OAuth methods", async () => {
      for (const method of ["password", "oauth_provider/authorization_code", "token_refresh"]) {
        const event = eventFor(clientId, method);
        delete event.claims.client_id;
        assert.deepEqual(await invoke(db, event), { claims: event.claims });
      }
    });
    await t.test("a root-level client_id cannot claim the TORO binding", async () => {
      const event = eventFor(otherClientId);
      event.client_id = clientId;
      assert.deepEqual(await invoke(db, event), { claims: event.claims });
    });
    await t.test("user-editable metadata cannot claim the TORO binding", async () => {
      const event = eventFor(otherClientId);
      event.claims.user_metadata.client_id = clientId;
      assert.deepEqual(await invoke(db, event), { claims: event.claims });
    });
    await t.test("prefix or suffix matches cannot claim the TORO binding", async () => {
      const event = eventFor(clientId + "-other");
      assert.deepEqual(await invoke(db, event), { claims: event.claims });
    });
    await t.test("other authentication methods are unchanged even with that client field", async () => {
      for (const method of ["password", "oauth", "anonymous", "sso/saml", "otp"]) {
        const event = eventFor(clientId, method);
        assert.deepEqual(await invoke(db, event), { claims: event.claims });
      }
    });
    await t.test("other clients keep custom claims and audience shapes unchanged", async () => {
      const event = eventFor(otherClientId, "token_refresh");
      event.claims.aud = ["authenticated", "https://other.synthetic.invalid/api"];
      event.claims.custom_future_claim = { nested: [1, false, null] };
      assert.deepEqual(await invoke(db, event), { claims: event.claims });
    });
    await t.test("hook is an invoker function with an empty search path", async () => {
      const { rows } = await db.query("select prosecdef, provolatile, proconfig from pg_proc where oid = $1::regprocedure", [functionName]);
      assert.equal(rows[0].prosecdef, false);
      assert.equal(rows[0].provolatile, "i");
      assert.deepEqual(rows[0].proconfig, ['search_path=""']);
    });
    await t.test("client-facing roles cannot invoke the hook", async () => {
      for (const role of ["anon", "authenticated", "service_role"]) {
        await assert.rejects(invoke(db, eventFor(), role), error => error.code === "42501");
      }
    });
    await t.test("only the auth service has an explicit non-owner EXECUTE grant", async () => {
      const { rows } = await db.query("select r.rolname from pg_proc p cross join lateral aclexplode(p.proacl) a left join pg_roles r on r.oid = a.grantee where p.oid = $1::regprocedure and a.grantee <> p.proowner and a.privilege_type = 'EXECUTE' order by r.rolname nulls first", [functionName]);
      assert.deepEqual(rows, [{ rolname: "supabase_auth_admin" }]);
    });
    await t.test("reapplying cannot overwrite an existing function", async () => {
      const before = (await db.query("select pg_get_functiondef($1::regprocedure) as definition", [functionName])).rows[0].definition;
      await assert.rejects(db.exec(populate(sql)), /already exists/);
      await db.exec("rollback");
      const after = (await db.query("select pg_get_functiondef($1::regprocedure) as definition", [functionName])).rows[0].definition;
      assert.equal(after, before);
    });
    await t.test("unknown default function grants abort creation rather than exposing the hook", async () => {
      await db.exec("drop function public.toro_mcp_token_resource_hook_v1(jsonb); create role unexpected_hook_caller; alter default privileges grant execute on functions to unexpected_hook_caller;");
      await assert.rejects(db.exec(populate(sql)), /unexpected default EXECUTE grants/);
      await db.exec("rollback");
      const { rows } = await db.query("select to_regprocedure($1) as installed", [functionName]);
      assert.equal(rows[0].installed, null);
    });
  } finally { await db.close(); }
});
