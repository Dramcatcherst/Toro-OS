import { z } from "zod";
import type { ToroResolvedContext } from "@/features/context/types";

const uuid = z.string().uuid();
const text = (length: number) => z.string().max(length);
const nullableText = (length: number) => text(length).nullable();
const instant = z.string().datetime({ offset: true });
// PostgreSQL DATE is a calendar label, never an instant or an invented UTC midnight.
const calendarDate = z.string().date().nullable();
const boundedItem = text(1000).refine(value => [...value].length <= 500);

export const knowledgeRequestSchema = z.object({
  query: z.string().trim().max(500).optional(),
  propertyId: uuid.nullable().optional(),
  knowledgeKey: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,239}$/).optional(),
  limit: z.number().int().min(1).max(25).optional(),
}).strict();

const historicalReferenceSchema = z.object({
  sourcePath: text(240).min(1), sourceFingerprint: z.string().regex(/^[a-f0-9]{32}$/),
  receiptKey: nullableText(320), status: z.literal("historical_reference_needs_review"),
  recordedAt: instant.nullable(), kind: z.literal("historical_reference"),
  runtimeEnabled: z.literal(false), sourceOfTruth: z.literal(false), requiresHumanVerification: z.literal(true),
  source: z.object({ provider: nullableText(240), filename: nullableText(500), version: nullableText(240),
    date: nullableText(128), canonicalRelease: nullableText(500) }).strict(),
  sections: z.array(z.object({ title: text(240), items: z.array(boundedItem).max(20) }).strict()).max(8),
  contentTruncated: z.boolean(),
}).strict();

export const knowledgeRowSchema = z.object({
  id: uuid, orgId: uuid, propertyId: uuid.nullable(), knowledgeKey: text(240).min(1),
  knowledgeClass: text(100), title: text(600), contentEs: nullableText(40000), contentEn: nullableText(40000),
  contentTruncated: z.boolean(), active: z.literal(true), visibility: z.enum(["internal", "guest_safe"]),
  audience: z.array(text(160)).max(32), verifiedStatus: text(100), riskLevel: nullableText(100),
  requiresHumanVerification: z.boolean(), effectiveFrom: calendarDate, effectiveTo: calendarDate,
  lastVerified: calendarDate, nextReview: calendarDate, updatedAt: instant,
  source: z.object({ system: nullableText(240), table: nullableText(400), recordId: nullableText(500) }).strict(),
  historicalReferences: z.array(historicalReferenceSchema).max(4), hasHistoricalReferences: z.boolean(),
  historicalProjectionStatus: z.enum(["absent", "ready", "needs_review"]), historicalProjectedAt: instant.nullable(),
}).strict().refine(row => !row.effectiveFrom || !row.effectiveTo || row.effectiveFrom <= row.effectiveTo);

export const knowledgeEnvelopeSchema = z.object({
  contract: z.literal("toro-knowledge-read-v1"), actorId: uuid, orgId: uuid, propertyId: uuid.nullable(),
  generatedAt: instant, mode: z.enum(["catalog", "detail"]), limit: z.number().int().min(1).max(25),
  hasMore: z.boolean(), properties: z.array(z.object({id: uuid,orgId: uuid,name:text(500)}).strict()).max(25),
  propertiesHasMore: z.boolean(), rows: z.array(knowledgeRowSchema).max(25),
}).strict();

export type KnowledgeRequest = z.infer<typeof knowledgeRequestSchema>;
export type KnowledgeRow = z.infer<typeof knowledgeRowSchema>;
export type KnowledgeEnvelope = z.infer<typeof knowledgeEnvelopeSchema>;
/** Descriptive/source metadata only; canonical identity and authorization fields remain exact. */
export type KnowledgeReadData = KnowledgeEnvelope & { metadataCompleteness: "bounded_not_guaranteed" };
export type KnowledgeView = {
  state: "ready" | "denied" | "unavailable" | "invalid_request";
  data?: KnowledgeReadData;
  reason?: "connection_pending" | "response_unverified";
};

type OrganizationContext = ToroResolvedContext & { orgId: string; membership: NonNullable<ToroResolvedContext["membership"]> };

/** Navigation eligibility only. The reader still obtains canonical membership using the caller's client. */
export function canRequestKnowledge(context: ToroResolvedContext | null): context is OrganizationContext {
  return Boolean(context && uuid.safeParse(context.userId).success && uuid.safeParse(context.orgId).success &&
    context.mode === "organization" && !context.requiresContextChoice && context.canUseOrganizationData &&
    context.allowedDataScopes.includes("work_org") && context.membership?.status === "active" &&
    context.membership.orgId === context.orgId &&
    context.membership.roles.some(role => role === "ADMIN" || role === "GERENCIA"));
}

/** Audience tags describe a document; they never grant a role or widen scope. */
export function canReadKnowledge(context: ToroResolvedContext | null): context is OrganizationContext {
  return canRequestKnowledge(context) && context.membership.source === "organization_memberships" &&
    uuid.safeParse(context.membership.membershipId).success;
}

export function knowledgeVerification(row: Pick<KnowledgeRow, "verifiedStatus" | "requiresHumanVerification">) {
  return row.verifiedStatus === "verified" && !row.requiresHumanVerification ? "verified" : "needs_review";
}
