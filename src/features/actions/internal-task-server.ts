import "server-only";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { resolveToroContextWithSupabase } from "@/features/context/resolver";
import { DIRECTORY_SCOPE } from "@/features/tools/directory";
import { internalCapabilityEnabled } from "@/lib/server/public-demo";
import { writeInternalTask } from "@/lib/supabase/internal-task-writer";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { canCreateToroInternalWork } from "./internal-work";

const uuid = z.string().uuid().transform(value => value.toLowerCase());
const version = z.string().datetime({ offset: true });
const title = z.string().trim().min(3).max(180).refine(value => !/\p{Cc}/u.test(value));
const update = z.object({ id: uuid, expectedVersion: version });
const commands = z.discriminatedUnion("action", [
  z.object({ action: z.literal("task.read"), id: uuid }).strict(),
  z.object({ action: z.literal("task.createExecutive"), requestId: uuid,
    title }).strict(),
  update.extend({ action: z.literal("task.revalidate"), reviewedTitle: title,
    reviewReference: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._:/-]{2,119}$/) }).strict(),
  update.extend({ action: z.literal("task.claim") }).strict(),
  update.extend({ action: z.literal("task.start") }).strict(),
  update.extend({ action: z.literal("task.complete"), evidence: z.string().trim().min(3).max(500) }).strict(),
]);

const executiveKey = "toro_executive_control";
const executiveProject = z.object({
  id: uuid, org_id: z.literal(DIRECTORY_SCOPE.orgId), property_id: z.literal(DIRECTORY_SCOPE.propertyId),
  project_key: z.literal(executiveKey), active: z.literal(true), merged_into_project_key: z.null(),
});
const projectFields = "id,org_id,property_id,project_key,active,merged_into_project_key";

const taskRow = z.object({
  id: uuid, org_id: uuid, task_key: z.string().startsWith("toro_intake:"),
  task_name: z.string().min(1), status: z.string(), updated_at: version,
  assignee_name: z.string().nullable(), needs_revalidation: z.boolean(),
  property_id: z.null(), project_id: uuid.nullable(), project: z.unknown(),
  source_system: z.literal("TORO"), source_record_id: z.string().min(1), canonical_module_key: z.string(),
  source_table: z.literal("brain.internal-work"), active: z.boolean(),
  completion_notes: z.string().nullable(),
}).refine(row => {
  if (row.active !== (row.status !== "completed") || row.task_key !== "toro_intake:" + row.source_record_id)
    return false;
  if (row.canonical_module_key === executiveKey) {
    const project = executiveProject.safeParse(row.project);
    return project.success && project.data.id === row.project_id && project.data.org_id === row.org_id &&
      /^portal:[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(row.source_record_id);
  }
  // A missing embedded project can mean RLS filtered it. Only unlinked tasks may omit it.
  if (row.project_id === null) return row.project === null;
  return z.object({ id: z.literal(row.project_id), org_id: z.literal(row.org_id), property_id: z.null() })
    .safeParse(row.project).success;
});
type Task = z.infer<typeof taskRow>;
const fields = "id,org_id,task_key,task_name,status,updated_at,assignee_name,needs_revalidation,source_table,active,completion_notes," +
  "property_id,source_system,source_record_id,canonical_module_key,project_id," +
  `project:projects!tasks_project_id_fkey(${projectFields})`;

function scoped(client: SupabaseClient, org: string, id: string) {
  return client.schema("operations").from("tasks").select(fields)
    .eq("org_id", org).eq("id", id).eq("source_table", "brain.internal-work")
    .is("property_id", null).eq("source_system", "TORO");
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
  if (!internalCapabilityEnabled("TORO_BRAIN_CANONICAL_READ_ENABLED")
      || (!read && !internalCapabilityEnabled("TORO_INTERNAL_WORK_WRITE_ENABLED"))
      || process.env.TORO_DEPLOYMENT_MODE !== "internal") return { state: "unavailable" };
  if (command.action === "task.createExecutive" && !internalCapabilityEnabled("TORO_INTERNAL_WORK_EXECUTIVE_ENABLED"))
    return { state: "unavailable" };
  if (!read && command.action !== "task.createExecutive" && !internalCapabilityEnabled("TORO_INTERNAL_WORK_TRANSITIONS_ENABLED"))
    return { state: "unavailable" };
  if (command.action === "task.revalidate" && !internalCapabilityEnabled("TORO_INTERNAL_WORK_REVALIDATION_ENABLED"))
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
    const target = await client.schema("operations").from("projects").select(projectFields)
      .eq("org_id", org).eq("project_key", executiveKey).eq("active", true).maybeSingle();
    const project = executiveProject.safeParse(target.data);
    if (target.error || !project.success) return { state: "unavailable" };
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
        row.data.canonical_module_key !== executiveKey || row.data.project_id !== project.data.id ||
        row.data.task_key !== "toro_intake:portal:" + command.requestId || row.data.task_name !== command.title)
      return { state: "unverified" };
    return receipt(result.data.state, row.data);
  }

  const employee = uuid.safeParse(context.membership?.employeeId);
  if (!read && (org !== DIRECTORY_SCOPE.orgId || !employee.success)) return { state: "forbidden" };

  // Use the caller's scoped reader for both GET and PATCH. A privileged writer
  // must never be used to discover tasks hidden by the caller's RLS.
  const current = await scoped(client, org, command.id).maybeSingle();
  if (current.error) return { state: "unavailable" };
  if (!current.data) return { state: "not_found" };
  const snapshot = taskRow.safeParse(current.data);
  if (!snapshot.success || snapshot.data.org_id !== org || snapshot.data.id !== command.id)
    return { state: "unavailable" };
  if (command.action === "task.read") return receipt("read", snapshot.data);

  if (!employee.success || !snapshot.data.project_id || snapshot.data.canonical_module_key !== executiveKey)
    return { state: "forbidden" };
  // Keep the caller's expected version intact. Only the locked RPC can distinguish
  // a stale command from a replay of a previously committed receipt.
  const evidence = command.action === "task.complete" ? command.evidence : null;
  const review = command.action === "task.revalidate"
    ? { title: command.reviewedTitle, reference: command.reviewReference } : null;
  // The database binds the session to the employee and serializes all
  // transitions with the receipt. Never retry via a direct table update.
  const { data, error } = await writeInternalTask(client, context.userId, {
    projectId: snapshot.data.project_id, taskKey: snapshot.data.task_key,
    p_org: org, p_employee: employee.data, p_task: command.id, p_action: command.action,
    p_expected: command.expectedVersion, p_evidence: review ? JSON.stringify(review) : evidence,
  });
  if (error) {
    if (error.code === "42501") return { state: "forbidden" };
    if (error.code === "UNVERIFIED") return { state: "unverified" };
    if (error.code === "22023") return { state: "invalid" };
    return { state: "unavailable" };
  }
  const refusal = z.object({ state: z.enum(["conflict", "not_found"]) }).safeParse(data);
  if (refusal.success) return refusal.data;
  const result = z.object({
    id: uuid, receiptId: uuid, version, state: z.enum(["updated", "replayed"]),
  }).safeParse(data);
  if (!result.success || result.data.id !== command.id) return { state: "unverified" };

  // Read through the caller's own RLS, including deactivated completed rows.
  const check = await scoped(client, org, command.id).maybeSingle();
  const after = taskRow.safeParse(check.data);
  const status = review || command.action === "task.claim" ? "planned" :
    command.action === "task.start" ? "in_progress" : "completed";
  if (check.error || !after.success || after.data.org_id !== org || after.data.id !== command.id ||
      after.data.project_id !== snapshot.data.project_id || after.data.task_key !== snapshot.data.task_key ||
      after.data.canonical_module_key !== executiveKey || after.data.status !== status || after.data.needs_revalidation ||
      (review ? after.data.assignee_name !== null || after.data.task_name !== review.title : !after.data.assignee_name?.trim()) ||
      after.data.completion_notes !== evidence || after.data.updated_at !== result.data.version)
    return { state: "unverified" };
  return { ...receipt(result.data.state, after.data), receiptId: result.data.receiptId };
}
