import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { resolveToroContextWithSupabase, type ToroContextFailure } from "@/features/context/resolver";
import type { ToroResolvedContext } from "@/features/context/types";
import type { KnowledgeItem, KnowledgeLookup, KnowledgeReadFailure, KnowledgeReadFailureReason, KnowledgeReadResult } from "./types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const KEY = /^[a-z0-9][a-z0-9_.:-]{0,199}$/i;
const READER_ROLES = new Set(["ADMIN", "GERENCIA"]);
const CANONICAL_ROLES = new Set(["ADMIN", "GERENCIA", "RRHH", "JEFE_DEPARTAMENTO", "CONTABILIDAD", "AUDITOR", "EMPLEADO"]);
const COLUMNS = "id,org_id,property_id,knowledge_key,knowledge_class,title,content_es,content_en,visibility,audience,verified_status,requires_human_verification,effective_from,effective_to,last_verified,next_review,active,source_system,source_table,source_record_id,updated_at";
type AuthorizedContext = ToroResolvedContext & { orgId: string; membership: NonNullable<ToroResolvedContext["membership"]> };

function failure(state: KnowledgeReadFailure["state"], reason: KnowledgeReadFailureReason): KnowledgeReadFailure {
  return { state, reason, coverage: { kind: "exact_key", complete: false, limit: 2, returnedCount: 0 } };
}

function sourceFailure(code?: string) {
  return failure("unavailable", code === "42501" ? "source_access_denied" : "source_unavailable");
}

function contextFailure(code: ToroContextFailure | undefined): KnowledgeReadFailure {
  if (code === "auth_identity") return failure("denied", "unauthenticated");
  if (code === "membership_source") return failure("unavailable", "membership_source_unavailable");
  if (code && ["session_transport", "role_transport", "membership_transport", "employee_context", "role_shape"].includes(code)) {
    return failure("unavailable", "context_unavailable");
  }
  return failure("denied", "scope_denied");
}

function eligible(context: ToroResolvedContext | null, expected: KnowledgeLookup["expectedContext"]): context is AuthorizedContext {
  return Boolean(context && context.userId === expected.userId && context.orgId === expected.orgId &&
    context.mode === "organization" && !context.requiresContextChoice && context.canUseOrganizationData &&
    context.allowedDataScopes.includes("work_org") && context.membership?.source === "organization_memberships" &&
    context.membership.membershipId && context.membership.orgId === context.orgId &&
    context.membership.status === "active" && context.membership.roles.some(role => READER_ROLES.has(role)));
}

function authority(context: AuthorizedContext) {
  return JSON.stringify([context.userId, context.orgId, context.membership.membershipId,
    [...context.membership.roles].sort()]);
}

function object(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}
const nullableText = (value: unknown): value is string | null => value === null || typeof value === "string";
const isUuid = (value: unknown): value is string => typeof value === "string" && UUID.test(value);

function calendarDate(value: unknown): value is string | null {
  if (value === null) return true;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return year > 0 && month >= 1 && month <= 12 && day >= 1 && day <= days[month - 1];
}

function timestamp(value: unknown): value is string {
  return typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value) &&
    calendarDate(value.slice(0, 10)) && Number.isFinite(Date.parse(value));
}

function project(row: Record<string, unknown>): KnowledgeItem | null {
  const textFields = ["knowledge_class", "content_es", "content_en", "source_system", "source_table", "source_record_id"];
  const dateFields = ["effective_from", "effective_to", "last_verified", "next_review"];
  if (!isUuid(row.id) || typeof row.title !== "string" || !row.title.trim() ||
      typeof row.verified_status !== "string" || !row.verified_status.trim() ||
      typeof row.requires_human_verification !== "boolean" ||
      !textFields.every(key => nullableText(row[key])) || !dateFields.every(key => calendarDate(row[key])) ||
      !timestamp(row.updated_at)) return null;
  const from = row.effective_from as string | null, to = row.effective_to as string | null;
  if (from && to && from > to) return null;
  const review = row.next_review as string | null;
  return {
    reference: `operations.knowledge_items/${row.id}`,
    knowledgeKey: row.knowledge_key as string, knowledgeClass: row.knowledge_class as string | null,
    title: row.title, scope: { orgId: row.org_id as string, propertyId: row.property_id as string },
    content: { es: row.content_es as string | null, en: row.content_en as string | null },
    provenance: { sourceSystem: row.source_system as string | null, sourceTable: row.source_table as string | null,
      sourceRecordId: row.source_record_id as string | null, rowUpdatedAt: row.updated_at },
    verification: { rowStatus: row.verified_status, requiresHumanVerification: row.requires_human_verification,
      lastVerifiedDate: row.last_verified as string | null, extractedContent: "not_evaluated" },
    // Row update, row verification, declared effectiveness and source freshness are different facts.
    freshness: "unknown",
    // These four source columns are PostgreSQL DATE. Do not invent UTC midnight,
    // an inclusive/exclusive end, or a review deadline from a calendar label.
    validity: { effectiveFrom: from, effectiveTo: to, state: "unknown" },
    review: { nextReviewDate: review, state: "unknown" },
  };
}

/** Exact-key preparation only. The caller supplies its user-bound client, never an admin/worker client. */
export async function loadKnowledgeItemWithClient(
  client: SupabaseClient,
  input: KnowledgeLookup,
  options: { asOf?: Date } = {},
): Promise<KnowledgeReadResult> {
  if (!input || typeof input.knowledgeKey !== "string" || !KEY.test(input.knowledgeKey) ||
      !isUuid(input.propertyId) || !isUuid(input.expectedContext?.userId) || !isUuid(input.expectedContext?.orgId)) {
    return failure("denied", "invalid_request");
  }
  // Snapshot scalar restrictions before any await; mutable caller input cannot widen a later query.
  const key = input.knowledgeKey, propertyId = input.propertyId;
  const expected = { userId: input.expectedContext.userId, orgId: input.expectedContext.orgId };
  const asOf = options.asOf === undefined ? Date.now() : options.asOf instanceof Date ? options.asOf.getTime() : NaN;
  if (!Number.isFinite(asOf)) return failure("denied", "invalid_request");
  const resolve = async () => {
    let diagnostic: ToroContextFailure | undefined;
    try {
      const context = await resolveToroContextWithSupabase(client, { mode: "organization", orgId: expected.orgId },
        undefined, code => { diagnostic = code; }, { requireCanonicalMembership: true });
      return { context, failure: contextFailure(diagnostic) };
    } catch { return { context: null, failure: failure("unavailable", "context_unavailable") }; }
  };
  const initial = await resolve();
  if (!eligible(initial.context, expected)) return initial.failure;
  const initialAuthority = authority(initial.context);
  const readerRoles = initial.context.membership.roles.filter(role => READER_ROLES.has(role));
  const revalidate = async (): Promise<KnowledgeReadFailure | null> => {
    const current = await resolve();
    if (!eligible(current.context, expected) || authority(current.context) !== initialAuthority) {
      return current.failure.state === "unavailable" ? current.failure : failure("denied", "authorization_changed");
    }
    return null;
  };
  const property = async (): Promise<KnowledgeReadFailure | null> => {
    try {
      const result = await client.from("properties").select("id,org_id,deleted_at")
        .eq("id", propertyId).eq("org_id", expected.orgId).is("deleted_at", null).limit(2);
      if (result.error) return sourceFailure(result.error.code);
      if (!Array.isArray(result.data) || result.data.length !== 1 || !object(result.data[0]) ||
          result.data[0].id !== propertyId || result.data[0].org_id !== expected.orgId || result.data[0].deleted_at !== null) {
        return failure("denied", "property_scope_denied");
      }
      return null;
    } catch { return sourceFailure(); }
  };
  const propertyBefore = await property();
  if (propertyBefore) return propertyBefore;
  const beforeRead = await revalidate();
  if (beforeRead) return beforeRead;

  let source: { data: unknown; error: { code?: string } | null };
  try {
    source = await client.schema("operations").from("knowledge_items").select(COLUMNS)
      .eq("org_id", expected.orgId).eq("property_id", propertyId).eq("knowledge_key", key).eq("active", true).limit(2);
  } catch { return sourceFailure(); }
  if (source.error) return sourceFailure(source.error.code);
  // No source content is released before the actor, canonical membership and property are rechecked.
  const propertyAfter = await property();
  if (propertyAfter) return propertyAfter;
  const afterRead = await revalidate();
  if (afterRead) return afterRead;
  if (!Array.isArray(source.data)) return failure("unavailable", "malformed_source");
  if (source.data.length > 1) return failure("unavailable", "ambiguous_source");
  if (!source.data.length) return failure("not_visible", "no_visible_match");
  const row = source.data[0];
  if (!object(row)) return failure("unavailable", "malformed_source");
  if (row.org_id !== expected.orgId || row.property_id !== propertyId || row.knowledge_key !== key || row.active !== true) {
    return failure("denied", "row_scope_denied");
  }
  if (row.visibility !== "internal" && row.visibility !== "public") return failure("denied", "visibility_denied");
  if (!Array.isArray(row.audience) || row.audience.length === 0 ||
      !row.audience.every(value => typeof value === "string" && CANONICAL_ROLES.has(value.toUpperCase())) ||
      !row.audience.some(value => readerRoles.some(role => role === value.toUpperCase()))) {
    return failure("denied", "audience_denied");
  }
  const item = project(row);
  if (!item) return failure("unavailable", "malformed_source");
  return { state: "ready", item, observedAt: new Date(asOf).toISOString(),
    coverage: { kind: "exact_key", complete: false, limit: 2, returnedCount: 1 } };
}
