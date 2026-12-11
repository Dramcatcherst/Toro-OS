import { z } from "zod";
import type { ToroResolvedContext } from "@/features/context/types";

const uuid = z.string().uuid();
const canonicalRole = z.enum(["ADMIN", "RRHH", "GERENCIA", "JEFE_DEPARTAMENTO", "CONTABILIDAD", "AUDITOR", "EMPLEADO"]);
const entrySchema = z.object({
  user_id: uuid,
  display_name: z.string().max(240).refine(name => [...name].length <= 120).nullable(),
  employee_link: z.enum(["linked", "unlinked", "ambiguous"]),
  membership_status: z.enum(["active", "invited", "suspended", "offboarded", "missing", "ambiguous", "unknown"]),
  membership_current: z.boolean(),
  role_codes: z.array(canonicalRole).max(32),
}).strict().refine(entry =>
  (!entry.membership_current || entry.membership_status === "active") &&
  (entry.employee_link === "linked" || entry.display_name === null) &&
  new Set(entry.role_codes).size === entry.role_codes.length,
);
export const usersAccessEnvelopeSchema = z.object({
  schema_version: z.literal(1), org_id: uuid, actor_id: uuid, actor_membership_id: uuid,
  retrieved_at: z.string().datetime({ offset: true }), limit: z.literal(100), has_more: z.boolean(),
  // The unfiltered population includes at least its verified administrator.
  entries: z.array(entrySchema).min(1).max(100),
  verification: z.literal("membership_and_roles_only"),
}).strict().refine(data =>
  (!data.has_more || data.entries.length === data.limit) &&
  new Set(data.entries.map(entry => entry.user_id)).size === data.entries.length,
);
export type UsersAccessEntry = z.infer<typeof entrySchema>;
export type UsersAccessData = z.infer<typeof usersAccessEnvelopeSchema>;
export type UsersAccessView =
  | { state: "ready"; data: UsersAccessData }
  | { state: "denied" }
  | { state: "unavailable"; reason?: "connection_pending" | "response_unverified" };

type OrganizationContext = ToroResolvedContext & { orgId: string; membership: NonNullable<ToroResolvedContext["membership"]> };

/** Navigation eligibility only; the server obtains current canonical membership. */
export function canRequestUsersAccess(context: ToroResolvedContext | null): context is OrganizationContext {
  return Boolean(context && uuid.safeParse(context.userId).success && uuid.safeParse(context.orgId).success &&
    context.mode === "organization" && !context.requiresContextChoice && context.canUseOrganizationData &&
    context.allowedDataScopes.includes("work_org") && context.membership?.status === "active" &&
    context.membership.orgId === context.orgId && context.membership.roles.includes("ADMIN"));
}
export function canReadUsersAccess(context: ToroResolvedContext | null): context is OrganizationContext {
  return canRequestUsersAccess(context) && context.membership.source === "organization_memberships" &&
    uuid.safeParse(context.membership.membershipId).success;
}
