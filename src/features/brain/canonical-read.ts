import "server-only";
import { internalCapabilityEnabled } from "@/lib/server/public-demo";

import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

import type { ToroResolvedContext } from "@/features/context/types";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { readPortalBrainRpc, portalReadRpcSelected } from "@/lib/server/portal-read-rpc";

export const CANONICAL_BRAIN_READ_CONTRACT = "stage-c-read-v1" as const;

export type CanonicalOrganizationSummary = {
  ref: string;
  label: string;
  status: string;
};

export type CanonicalProjectSummary = {
  ref: string;
  label: string;
  status: string | null;
  priority: string | null;
  businessArea: string | null;
  moduleKey: string | null;
  completionPct: number | null;
  needsRevalidation: boolean;
  sourceSystem: string | null;
  updatedAt: string;
};

export type CanonicalSourceAuthoritySummary = {
  ref: string;
  domain: string;
  officialSource: string;
  authorityLevel: string | null;
  approvalRequired: boolean;
  status: string;
  lastReviewed: string | null;
};

export type CanonicalDomainGovernanceSummary = {
  ref: string;
  domain: string;
  criticality: string;
  qualityTarget: number | null;
  qualityScore: number | null;
  lastReviewedAt: string | null;
  nextReviewAt: string | null;
};

export type CanonicalKrossHealthSummary = {
  ref: string;
  sourceName: string | null;
  snapshotKind: string | null;
  sourceAsOf: string | null;
  observedAt: string | null;
  liveRequired: boolean;
  freshness: string | null;
  safeForCurrentState: boolean;
};

export type CanonicalBrainReadSlice = {
  contractVersion: typeof CANONICAL_BRAIN_READ_CONTRACT;
  generatedAt: string;
  scopeRef: string;
  organization: CanonicalOrganizationSummary;
  projects: CanonicalProjectSummary[];
  sourceAuthority: CanonicalSourceAuthoritySummary[];
  domainGovernance: CanonicalDomainGovernanceSummary[];
  krossHealth: CanonicalKrossHealthSummary[];
};

type OrganizationRow = {
  id: string;
  name: string;
  status: string;
};

type ProjectRow = {
  id: string;
  project_name: string;
  priority: string | null;
  status: string | null;
  business_area: string | null;
  canonical_module_key: string | null;
  completion_pct: number | string | null;
  needs_revalidation: boolean;
  source_system: string | null;
  updated_at: string;
};

type SourceAuthorityRow = {
  id: string;
  domain: string;
  official_source: string;
  human_approval_required: boolean;
  authority_level: string | null;
  rule_status: string;
  last_reviewed: string | null;
};

type DomainGovernanceRow = {
  id: string;
  domain: string;
  criticality: string;
  quality_target: number | string | null;
  current_quality_score: number | string | null;
  last_reviewed_at: string | null;
  next_review_at: string | null;
};

type KrossHealthRow = {
  id: string | null;
  source_name: string | null;
  snapshot_kind: string | null;
  source_as_of: string | null;
  observed_at: string | null;
  live_required: boolean | null;
  freshness_status: string | null;
  safe_for_current_state: boolean | null;
  use_as_current_state?: boolean | null;
  max_expected_age?: string | null;
};

function stableProjectionRef(kind: string, canonicalId: string) {
  const digest = createHash("sha256")
    .update(`${kind}:${canonicalId}`)
    .digest("hex")
    .slice(0, 20);

  return `${kind}:${digest}`;
}

export function canonicalScopeRefForOrgId(orgId: string) {
  return stableProjectionRef("scope", orgId);
}

function nullableNumber(value: number | string | null): number | null {
  if (value === null) return null;
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number : null;
}

function assertOrganizationContext(
  context: ToroResolvedContext,
): asserts context is ToroResolvedContext & {
  mode: "organization";
  orgId: string;
  membership: NonNullable<ToroResolvedContext["membership"]>;
} {
  if (
    context.mode !== "organization" ||
    !context.orgId ||
    !context.membership ||
    context.membership.status !== "active" ||
    context.membership.orgId !== context.orgId ||
    !context.canUseOrganizationData
  ) {
    throw new Error("Canonical Brain read requires an active organization context.");
  }
}

/** A current-state grant requires explicit admission and bounded, coherent source evidence.
 * Older narrow-RPC payloads omit admission/TTL; they remain informational only. */
function safeCurrentKrossHealth(row: KrossHealthRow, generatedAt: string): boolean {
  if (row.live_required !== true || row.use_as_current_state !== true ||
      row.safe_for_current_state !== true || row.freshness_status !== "fresh" ||
      typeof row.snapshot_kind !== "string" ||
      /forecast|historical|staging|deferred/i.test(row.snapshot_kind)) return false;
  const interval = typeof row.max_expected_age === "string" &&
    /^(\d{1,3}):([0-5]\d):([0-5]\d)(?:\.(\d{1,3}))?$/.exec(row.max_expected_age);
  if (!interval) return false;
  const ttl = Math.min(6 * 3600000, Number(interval[1]) * 3600000 +
    Number(interval[2]) * 60000 + Number(interval[3]) * 1000 +
    Number((interval[4] ?? "").padEnd(3, "0")));
  const stamp = (value: string | null) => {
    const parts = typeof value === "string" && /^(\d{4}-\d{2}-\d{2})T([01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.exec(value);
    if (!parts) return NaN;
    const day = Date.parse(parts[1] + "T00:00:00Z");
    return Number.isFinite(day) && new Date(day).toISOString().slice(0,10) === parts[1] ? Date.parse(value!) : NaN;
  };
  const source = stamp(row.source_as_of), observed = stamp(row.observed_at), now = stamp(generatedAt);
  return ttl > 0 && [source, observed, now].every(Number.isFinite) &&
    source <= observed && observed <= now && now - source <= ttl;
}

export function projectCanonicalBrainReadSlice(input: {
  orgId: string;
  organization: OrganizationRow;
  projects: ProjectRow[];
  sourceAuthority: SourceAuthorityRow[];
  domainGovernance: DomainGovernanceRow[];
  krossHealth: KrossHealthRow[];
  generatedAt?: string;
}): CanonicalBrainReadSlice {
  const generatedAt = input.generatedAt ?? new Date().toISOString();
  return {
    contractVersion: CANONICAL_BRAIN_READ_CONTRACT,
    generatedAt,
    scopeRef: canonicalScopeRefForOrgId(input.orgId),
    organization: {
      ref: stableProjectionRef("organization", input.organization.id),
      label: input.organization.name,
      status: input.organization.status,
    },
    projects: input.projects.map((row) => ({
      ref: stableProjectionRef("project", row.id),
      label: row.project_name,
      status: row.status,
      priority: row.priority,
      businessArea: row.business_area,
      moduleKey: row.canonical_module_key,
      completionPct: nullableNumber(row.completion_pct),
      needsRevalidation: row.needs_revalidation,
      sourceSystem: row.source_system,
      updatedAt: row.updated_at,
    })),
    sourceAuthority: input.sourceAuthority.map((row) => ({
      ref: stableProjectionRef("authority", row.id),
      domain: row.domain,
      officialSource: row.official_source,
      authorityLevel: row.authority_level,
      approvalRequired: row.human_approval_required,
      status: row.rule_status,
      lastReviewed: row.last_reviewed,
    })),
    domainGovernance: input.domainGovernance.map((row) => ({
      ref: stableProjectionRef("governance", row.id),
      domain: row.domain,
      criticality: row.criticality,
      qualityTarget: nullableNumber(row.quality_target),
      qualityScore: nullableNumber(row.current_quality_score),
      lastReviewedAt: row.last_reviewed_at,
      nextReviewAt: row.next_review_at,
    })),
    krossHealth: input.krossHealth.map((row, index) => ({
      ref: stableProjectionRef(
        "kross-health",
        row.id ?? `${row.source_name ?? "unknown"}:${row.snapshot_kind ?? "unknown"}:${index}`,
      ),
      sourceName: row.source_name,
      snapshotKind: row.snapshot_kind,
      sourceAsOf: row.source_as_of,
      observedAt: row.observed_at,
      liveRequired: row.live_required === true,
      freshness: row.freshness_status === "fresh" && !safeCurrentKrossHealth(row, generatedAt) ? "unverified" : row.freshness_status,
      safeForCurrentState: safeCurrentKrossHealth(row, generatedAt),
    })),
  };
}

export async function loadCanonicalBrainReadSliceWithClient(
  context: ToroResolvedContext,
  supabase: SupabaseClient,
): Promise<CanonicalBrainReadSlice> {
  if (!internalCapabilityEnabled("TORO_BRAIN_CANONICAL_READ_ENABLED")) {
    throw new Error("Canonical Brain read is disabled.");
  }
  assertOrganizationContext(context);

  if (portalReadRpcSelected()) {
    const bundle = await readPortalBrainRpc(context, supabase);
    if (bundle.sources.organization.rows.length !== 1) {
      throw new Error("Canonical Brain organization source unavailable.");
    }
    return projectCanonicalBrainReadSlice({
      orgId: context.orgId, generatedAt: new Date(bundle.generatedAt).toISOString(),
      organization: bundle.sources.organization.rows[0], projects: bundle.sources.projects.rows,
      sourceAuthority: bundle.sources.sourceAuthority.rows, domainGovernance: bundle.sources.domainGovernance.rows,
      krossHealth: bundle.sources.krossHealth.rows,
    });
  }

  const [
    organizationResult,
    projectsResult,
    authorityResult,
    governanceResult,
    krossResult,
  ] = await Promise.all([
      supabase
        .from("organizations")
        .select("id,name,status")
        .eq("id", context.orgId)
        .is("deleted_at", null)
        .limit(1),
      supabase
        .schema("operations")
        .from("projects")
        .select(
          "id,project_name,priority,status,business_area,canonical_module_key,completion_pct,needs_revalidation,source_system,updated_at",
        )
        .eq("org_id", context.orgId)
        .eq("active", true)
        .order("updated_at", { ascending: false })
        .limit(25),
      supabase
        .schema("integrations")
        .from("source_authority_rules")
        .select(
          "id,domain,official_source,human_approval_required,authority_level,rule_status,last_reviewed",
        )
        .eq("org_id", context.orgId)
        .order("domain", { ascending: true })
        .limit(25),
      supabase
        .schema("integrations")
        .from("domain_governance")
        .select(
          "id,domain,criticality,quality_target,current_quality_score,last_reviewed_at,next_review_at",
        )
        .eq("org_id", context.orgId)
        .order("domain", { ascending: true })
        .limit(25),
      supabase
        .schema("integrations")
        .from("kross_snapshot_health")
        .select(
          "id,source_name,snapshot_kind,source_as_of,observed_at,live_required,freshness_status,safe_for_current_state,use_as_current_state,max_expected_age",
        )
        .eq("org_id", context.orgId)
        .order("observed_at", { ascending: false })
        .limit(25),
    ]);

  for (const result of [
    organizationResult,
    projectsResult,
    authorityResult,
    governanceResult,
    krossResult,
  ]) {
    if (result.error) {
      throw new Error("Canonical Brain read source unavailable.");
    }
  }

  if (!Array.isArray(organizationResult.data) || organizationResult.data.length !== 1) {
    throw new Error("Canonical Brain organization source unavailable.");
  }

  return projectCanonicalBrainReadSlice({
    orgId: context.orgId,
    organization: organizationResult.data[0] as OrganizationRow,
    projects: (projectsResult.data ?? []) as ProjectRow[],
    sourceAuthority: (authorityResult.data ?? []) as SourceAuthorityRow[],
    domainGovernance: (governanceResult.data ?? []) as DomainGovernanceRow[],
    krossHealth: (krossResult.data ?? []) as KrossHealthRow[],
  });
}


export async function loadCanonicalBrainReadSlice(
  context: ToroResolvedContext,
): Promise<CanonicalBrainReadSlice> {
  if (!internalCapabilityEnabled("TORO_BRAIN_CANONICAL_READ_ENABLED")) {
    throw new Error("Canonical Brain read is disabled.");
  }
  // Preserve the existing fail-closed contract: invalid scope must be rejected
  // before any database client is created.
  assertOrganizationContext(context);
  const supabase = await createServerSupabaseClient();
  return loadCanonicalBrainReadSliceWithClient(context, supabase);
}
