import "server-only";

import { z } from "zod";
import type { ToroResolvedContext } from "@/features/context/types";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isPortalDeployment } from "@/lib/server/public-demo";

const text = z.string().nullable();
const task = z.object({
  key: z.string(), title: z.string(), module: text, status: text, active: z.boolean().nullable(),
  priority: text, disposition: text, owner: text, nextAction: text, doneWhen: text, dependency: text,
  target: text, reason: text, evidence: text, updatedAt: text, coordination: text,
});
const choice = z.enum(["A", "B", "C", "D"]);
const viewSchema = z.object({
  receipt: z.string(),
  cut: text,
  tasks: z.array(task),
  questionnaire: z.string(),
  acceptingAnswers: z.boolean(),
  questions: z.array(z.object({
    number: z.number().int(), area: z.string(), question: z.string(),
    options: z.partialRecord(choice, z.string()), tasks: z.array(z.string()), proof: z.string(),
    answer: z.object({ choice, reference: text, version: z.number().int(), recordedAt: z.string() }).nullable(),
  })),
  closures: z.number().int().nonnegative(),
  goal: z.number().int().positive(),
});

export type PendingAudit = z.infer<typeof viewSchema>;

export const pendingAnswerInput = z.object({
  questionnaire: z.string().regex(/^[A-Z0-9-]{1,100}$/),
  number: z.string().regex(/^(?:[1-9][0-9]?|100)$/).transform(Number),
  choice,
  reference: z.string().trim().max(240).regex(/^[^\u0000-\u001f\u007f]*$/u),
  version: z.string().regex(/^(?:0|[1-9][0-9]{0,2}|1000)$/).transform(Number),
});

export async function pendingOwnerClient(context: ToroResolvedContext) {
  if (!isPortalDeployment() || !context.orgId || context.mode !== "organization"
    || !context.canUseOrganizationData || context.requiresContextChoice
    || context.membership?.orgId !== context.orgId || context.membership.status !== "active"
    || !context.membership.roles.includes("ADMIN")) return null;
  const client = await createServerSupabaseClient();
  const { data, error } = await client.auth.getClaims();
  const claims = data?.claims;
  if (error) throw new Error("Could not verify Portal identity");
  if (claims?.sub !== context.userId || claims.app_metadata?.toro_role !== "FOUNDER") return null;
  return { client, orgId: context.orgId };
}

export async function loadPendingAudit(owner: NonNullable<Awaited<ReturnType<typeof pendingOwnerClient>>>) {
  const { data, error } = await owner.client.rpc("toro_portal_pending_audit_v1", { p_org_id: owner.orgId });
  if (error) return { state: "unavailable" } as const;
  if (data?.state === "scope_unavailable") return { state: "scope_unavailable" } as const;
  const view = viewSchema.safeParse(data);
  return view.success ? { state: "ready", data: view.data } as const : { state: "unavailable" } as const;
}

export async function recordPendingAnswer(
  owner: NonNullable<Awaited<ReturnType<typeof pendingOwnerClient>>>,
  input: z.infer<typeof pendingAnswerInput>,
) {
  const { data, error } = await owner.client.rpc("toro_portal_pending_audit_v1", {
    p_org_id: owner.orgId, p_questionnaire: input.questionnaire, p_question: input.number,
    p_choice: input.choice, p_reference: input.reference, p_expected_version: input.version,
  });
  if (error?.code === "42501" || data?.state === "scope_unavailable") return "unavailable";
  if (error) return "error";
  return z.enum(["recorded", "stale", "invalid"]).safeParse(data?.state).data ?? "error";
}
