// One exclusive connection per command. The HTTP request never supplies a DB role or actor.
import type { Client } from "pg";

export type TaskTransition = {
  // Derived from the scoped server read. Never supplied by the request body.
  projectId: string;
  taskKey: string;
  p_org: string;
  p_employee: string;
  p_task: string;
  p_action: "task.revalidate" | "task.claim" | "task.start" | "task.complete";
  p_expected: string;
  p_evidence: string | null;
};

export class TaskCommitUnknown extends Error {}

export async function runTaskTransition(client: Client, binding: {
  principal: string; database: string; actor: string;
}, args: TaskTransition): Promise<unknown> {
  await client.query("begin");
  try {
    const identity = await client.query(`
      select session_user as login, current_user as principal, current_database() as db,
             rolsuper or rolbypassrls as privileged
        from pg_catalog.pg_roles where rolname=current_user`);
    const row = identity.rows[0];
    if (identity.rows.length !== 1 || row.login !== binding.principal || row.principal !== binding.principal ||
        row.db !== binding.database || row.privileged !== false) throw new Error("Unexpected task session");

    // Bind only the server-verified subject, never a bearer token or user-provided claims.
    await client.query("select pg_catalog.set_config('request.jwt.claim.sub',$1,true)", [binding.actor]);
    const subject = await client.query("select auth.uid() as actor");
    if (subject.rows.length !== 1 || subject.rows[0].actor !== binding.actor)
      throw new Error("Task actor mismatch");

    const response = await client.query(
      `with operation as materialized (
         select public.toro_internal_task_transition_v1($1::uuid,$2::uuid,$3::uuid,$4::text,$5::timestamptz,$6::text) as result
       )
       select result, (result->>'version')::timestamptz > $5::timestamptz as advanced
       from operation`,
      [args.p_org,args.p_task,args.p_employee,args.p_action,args.p_expected,args.p_evidence]);
    const rowResult = response.rows[0];
    const result = rowResult?.result;
    if (response.rows.length !== 1 || !result) throw new Error("Task result mismatch");
    // Refusals must never persist side effects, even if the RPC changes.
    if (result.state === "not_found" || result.state === "conflict") {
      await client.query("rollback");
      return { state: result.state };
    }
    // PostgreSQL compares microseconds without rounding through JavaScript Date.
    if ((result.state !== "updated" && result.state !== "replayed") ||
        result.id !== args.p_task || rowResult.advanced !== true ||
        !args.projectId || !args.taskKey || result.projectId !== args.projectId || result.taskKey !== args.taskKey ||
        typeof result.receiptId !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(result.receiptId) ||
        typeof result.version !== "string" ||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/.test(result.version))
      throw new Error("Task result mismatch");
    try {
      const committed = await client.query("commit");
      if (committed.command !== "COMMIT") throw new TaskCommitUnknown();
    } catch {
      // COMMIT may already have reached the server. Never repeat the mutation here.
      throw new TaskCommitUnknown();
    }
    return { id: result.id, version: result.version, receiptId: result.receiptId, state: result.state };
  } catch (error) {
    await client.query("rollback").catch(() => {});
    throw error;
  }
}
