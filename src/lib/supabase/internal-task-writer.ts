import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Client } from "pg";
import type { SupabaseClient } from "@supabase/supabase-js";
import { internalCapabilityEnabled } from "@/lib/server/public-demo";
import { runTaskTransition, TaskCommitUnknown, type TaskTransition } from "./internal-task-transaction";

const principal = "toro_internal_task_writer_v1";
const database = "postgres";

// No service key, public RPC fallback or connection pool. The deployment provides the
// dedicated credential separately, and can revoke EXECUTE independently of the app.
export async function writeInternalTask(session: SupabaseClient, actor: string, args: TaskTransition) {
  const project = process.env.TORO_INTERNAL_TASK_PROJECT_REF;
  if (!project || !/^[a-z0-9]{20}$/.test(project)) return { error: { code: "UNAVAILABLE" } };
  const host = `db.${project}.supabase.co`;
  const password = process.env.TORO_INTERNAL_TASK_WRITER_PASSWORD;
  if (process.env.TORO_DEPLOYMENT_MODE !== "internal" ||
      process.env.NEXT_PUBLIC_SUPABASE_URL !== `https://${project}.supabase.co` ||
      !internalCapabilityEnabled("TORO_INTERNAL_WORK_WRITE_ENABLED") ||
      !internalCapabilityEnabled("TORO_INTERNAL_WORK_TRANSITIONS_ENABLED") ||
      (args.p_action === "task.revalidate" && !internalCapabilityEnabled("TORO_INTERNAL_WORK_REVALIDATION_ENABLED")) ||
      !password || password.length < 16 || /[\r\n\0]/.test(password))
    return { error: { code: "UNAVAILABLE" } };

  const { data: { user }, error } = await session.auth.getUser();
  if (error || !actor || user?.id !== actor || user.app_metadata?.force_password_change)
    return { error: { code: "42501" } };

  const ca = await readFile(join(process.cwd(),"src/lib/supabase/fixtures/supabase-prod-ca-2021.crt"),"utf8");
  const client = new Client({
    host, port: 5432, database, user: principal, password,
    ssl: { ca, servername: host, rejectUnauthorized: true, minVersion: "TLSv1.2" },
    connectionTimeoutMillis: 5000, lock_timeout: 3000, statement_timeout: 7000,
    query_timeout: 9000, idle_in_transaction_session_timeout: 10000,
    application_name: principal,
  });
  client.on("error", () => { /* The active query rejects. Never log driver payloads. */ });
  try {
    await client.connect();
    return { data: await runTaskTransition(client,{ principal,database,actor },args) };
  } catch (error) {
    if (error instanceof TaskCommitUnknown) return { error: { code: "UNVERIFIED" } };
    const code = (error as { code?: string })?.code;
    return { error: { code: code === "42501" || code === "22023" ? code : "UNAVAILABLE" } };
  } finally {
    await client.end().catch(() => {});
  }
}
