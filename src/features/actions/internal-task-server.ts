import "server-only";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { resolveToroContextWithSupabase } from "@/features/context/resolver";
import { DIRECTORY_SCOPE } from "@/features/tools/directory";
import { internalCapabilityEnabled } from "@/lib/server/public-demo";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { canCreateToroInternalWork } from "./internal-work";

const uuid = z.string().uuid().transform(value => value.toLowerCase());
const version = z.string().datetime({ offset: true });
const update = z.object({ id: uuid, expectedVersion: version });
const commands = z.discriminatedUnion("action", [
  z.object({ action: z.literal("task.read"), id: uuid }).strict(),
  z.object({ action: z.literal("task.createExecutive"), requestId: uuid,
    title: z.string().trim().min(3).max(180).refine(value => !/\p{Cc}/u.test(value)) }).strict(),
  update.extend({ action: z.literal("task.claim") }).strict(),
  update.extend({ action: z.literal("task.start") }).strict(),
  update.extend({ action: z.literal("task.complete"), evidence: z.string().trim().min(3).max(500) }).strict(),
]);

const taskRow = z.object({
  id: uuid, org_id: uuid, task_key: z.string().startsWith("toro_intake:"),
  task_name: z.string().min(1), status: z.string(), updated_at: version,
  assignee_name: z.string().nullable(), needs_revalidation: z.boolean(),
  source_table: z.literal("brain.internal-work"), active: z.boolean(),
  completion_notes: z.string().nullable(),
}).refine(row => row.active === (row.status !== "completed"));
type Task = z.infer<typeof taskRow>;
const fields = "id,org_id,task_key,task_name,status,updated_at,assignee_name,needs_revalidation,source_table,active,completion_notes";

function scoped(client: SupabaseClient, org: string, id: string) {
  return client.schema("operations").from("tasks").select(fields)
    .eq("org_id", org).eq("id", id).eq("source_table", "brain.internal-work");
}

function receipt(state: string, row: Task) {
  return { state, task: { id: row.id, title: row.task_name, status: row.status,
    assignee: row.assignee_name, version: row.updated_at, needsRevalidation: row.needs_revalidation },
    externalWrite: false, readBack: true };
}

export async function internalTask(input: unknown) {
  const parsed = commands.safeParse(input);
  if (!parsed.success) return { state: "invalid" };
  const command = parsed.data;
  const read = command.action === "task.read";
  if (!internalCapabilityEnabled(read ? "TORO_BRAIN_CANONICAL_READ_ENABLED" : "TORO_INTERNAL_WORK_WRITE_ENABLED")
      || process.env.TORO_DEPLOYMENT_MODE !== "internal") return { state: "unavailable" };
  if (command.action === "task.createExecutive" && !internalCapabilityEnabled("TORO_INTERNAL_WORK_EXECUTIVE_ENABLED"))
    return { state: "unavailable" };
  if (!read && command.action !== "task.createExecutive" && !internalCapabilityEnabled("TORO_INTERNAL_WORK_TRANSITIONS_ENABLED"))
    return { state: "unavailable" };
  const client = await createServerSupabaseClient();
  const context = await resolveToroContextWithSupabase(client, { mode: "organization" });
  if (!context) return { state: "unauthenticated" };
  if (!canCreateToroInternalWork(context) || !context.orgId) return { state: "forbidden" };
  const org = context.orgId;

  // The installed RPC has one fixed organization and its own narrower actor check.
  // Never fall back to a different writer or discard attributes of general intake.
  if (command.action === "task.createExecutive") {
    if (org !== DIRECTORY_SCOPE.orgId) return { state: "forbidden" };
    const { data, error } = await client.rpc("toro_portal_task_create_v1", {
      p_title: command.title, p_request: command.requestId,
    });
    if (error) return { state: error.code === "42501" ? "forbidden" : "unavailable" };
    if (data?.state === "conflict") return { state: "conflict" };
    const result = z.object({ state: z.enum(["created", "replayed"]), id: uuid }).safeParse(data);
    if (!result.success) return { state: "unverified" };
    const saved = await scoped(client, org, result.data.id).maybeSingle();
    const row = taskRow.safeParse(saved.data);
    if (saved.error || !row.success || row.data.org_id !== org || row.data.id !== result.data.id ||
        row.data.task_key !== "toro_intake:portal:" + command.requestId || row.data.task_name !== command.title)
      return { state: "unverified" };
    return receipt(result.data.state, row.data);
  }

  const current = await scoped(client, org, command.id).maybeSingle();
  if (current.error) return { state: "unavailable" };
  if (!current.data) return { state: "not_found" };
  const snapshot = taskRow.safeParse(current.data);
  if (!snapshot.success || snapshot.data.org_id !== org || snapshot.data.id !== command.id)
    return { state: "unavailable" };
  const row = snapshot.data;
  if (command.action === "task.read") return receipt("read", row);
  if (!row.active || row.needs_revalidation || row.updated_at !== command.expectedVersion) return { state: "conflict" };

  // Self-assignment only. Names are display data, never an authorization check.
  const name = context.membership?.employeePreferredName?.trim();
  if (!name || !context.membership?.employeeId) return { state: "forbidden" };
  const claim = command.action === "task.claim";
  const complete = command.action === "task.complete";
  if (row.status !== (complete ? "in_progress" : "planned") ||
      (claim ? row.assignee_name !== null : row.assignee_name !== name) ||
      row.completion_notes !== null) return { state: "conflict" };

  const next = new Date(Math.max(Date.now(), Date.parse(row.updated_at) + 1)).toISOString();
  const status = claim ? "planned" : complete ? "completed" : "in_progress";
  const notes = complete ? command.evidence : null;
  const mutation = client.schema("operations").from("tasks")
    .update({ ...(claim ? { assignee_name: name } : { status }),
      ...(complete ? { completion_notes: notes } : {}), updated_at: next })
    .eq("org_id", org).eq("id", row.id).eq("source_table", "brain.internal-work")
    .eq("task_key", row.task_key).eq("active", true).eq("needs_revalidation", false)
    .eq("updated_at", row.updated_at).eq("status", row.status).is("completion_notes", null);
  const saved = await (claim ? mutation.is("assignee_name", null) : mutation.eq("assignee_name", name))
    .select("id").maybeSingle();
  if (saved.error) return { state: saved.error.code === "42501" ? "forbidden" : "unavailable" };
  if (!saved.data) return { state: "conflict" };
  // The routing trigger deactivates completed rows. Read back by identity, not active queue.
  const check = await scoped(client, org, row.id).maybeSingle();
  const after = taskRow.safeParse(check.data);
  if (check.error || !after.success || after.data.org_id !== org || after.data.id !== row.id ||
      after.data.task_key !== row.task_key || after.data.status !== status || after.data.assignee_name !== name ||
      after.data.completion_notes !== notes || after.data.needs_revalidation ||
      Date.parse(after.data.updated_at) !== Date.parse(next)) return { state: "unverified" };
  return receipt("updated", after.data);
}
