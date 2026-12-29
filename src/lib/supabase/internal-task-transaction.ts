// One exclusive connection per command. The HTTP request never supplies a DB role or actor.
import type { Client } from "pg";

export type TaskTransition = {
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
      "select public.toro_internal_task_transition_v1($1::uuid,$2::uuid,$3::uuid,$4::text,$5::timestamptz,$6::text) as result",
      [args.p_org,args.p_task,args.p_employee,args.p_action,args.p_expected,args.p_evidence]);
    const result = response.rows[0]?.result;
    if (response.rows.length !== 1 || !result ||
        !["updated","replayed","not_found","conflict"].includes(result.state) ||
        (["updated","replayed"].includes(result.state) &&
          (result.id !== args.p_task || !result.receiptId || !result.version)))
      throw new Error("Task result mismatch");
    try {
      const committed = await client.query("commit");
      if (committed.command !== "COMMIT") throw new TaskCommitUnknown();
    } catch {
      // COMMIT may already have reached the server. Never repeat the mutation here.
      throw new TaskCommitUnknown();
    }
    return result;
  } catch (error) {
    await client.query("rollback").catch(() => {});
    throw error;
  }
}
