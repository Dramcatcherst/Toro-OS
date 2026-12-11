import { afterEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { loadKnowledgeItemWithClient } from "./server";

const USER = "00000000-0000-4000-8000-000000000001";
const ORG = "00000000-0000-4000-8000-000000000002";
const PROPERTY = "00000000-0000-4000-8000-000000000003";
const OTHER = "00000000-0000-4000-8000-000000000004";
const NOW = new Date("2026-12-11T17:00:00Z");
const request = () => ({ knowledgeKey: "hotel_policy_v1", propertyId: PROPERTY,
  expectedContext: { userId: USER, orgId: ORG } });
const row = (change: Record<string, unknown> = {}) => ({
  id: "00000000-0000-4000-8000-000000000005", org_id: ORG, property_id: PROPERTY,
  knowledge_key: "hotel_policy_v1", knowledge_class: "policy", title: "Hotel policy",
  content_es: "Política revisada", content_en: "Reviewed policy", visibility: "internal",
  audience: ["admin"], verified_status: "verified", requires_human_verification: false,
  effective_from: "2026-12-01", effective_to: "2026-12-31",
  last_verified: "2026-12-01", next_review: "2026-12-20",
  active: true, source_system: "approved-policy", source_table: "policies", source_record_id: "policy-v1",
  updated_at: "2026-12-11T16:00:00Z", ...change,
});

type Options = {
  rows?: unknown;
  properties?: unknown;
  roles?: readonly string[];
  authenticated?: boolean;
  membership?: boolean;
  membershipError?: string;
  sourceError?: string;
  throwSource?: boolean;
  afterProperty?: (state: State, count: number) => void;
  afterKnowledge?: (state: State) => void;
};
type State = { userId: string; roles: string[]; membership: boolean; properties: unknown };

/** Only the remote data boundary is doubled; the canonical context resolver is real. */
function fixture(options: Options = {}) {
  const state: State = { userId: USER, roles: [...(options.roles ?? ["ADMIN"])],
    membership: options.membership ?? true,
    properties: options.properties ?? [{ id: PROPERTY, org_id: ORG, deleted_at: null }] };
  let knowledgeReads = 0;
  let propertyReads = 0;
  const queries: { table: string; columns: string; filters: Record<string, unknown>; limit?: number }[] = [];
  const build = (table: string) => {
    const spec = { table, columns: "", filters: {} as Record<string, unknown>, limit: undefined as number | undefined };
    const execute = async () => {
      queries.push(structuredClone(spec));
      if (table === "public.user_roles") {
        expect(spec.filters).toMatchObject({ user_id: state.userId, status: "active", revoked_at: null });
        return { data: state.roles.map(code => ({ org_id: ORG, roles: { code } })), error: null };
      }
      if (table === "public.employees") return { data: [], error: null };
      if (table === "public.properties") {
        expect(spec.filters).toEqual({ id: PROPERTY, org_id: ORG, deleted_at: null });
        expect(spec.limit).toBe(2);
        const data = structuredClone(state.properties);
        options.afterProperty?.(state, ++propertyReads);
        return { data, error: null };
      }
      if (table === "operations.knowledge_items") {
        knowledgeReads++;
        expect(spec.filters).toEqual({ org_id: ORG, property_id: PROPERTY, knowledge_key: "hotel_policy_v1", active: true });
        expect(spec.limit).toBe(2);
        expect(spec.columns).not.toMatch(/structured_content|risk_level|\*/);
        options.afterKnowledge?.(state);
        if (options.throwSource) throw new Error("secret transport details");
        return { data: options.rows === undefined ? [row()] : options.rows,
          error: options.sourceError ? { code: options.sourceError, message: "secret SQL details" } : null };
      }
      throw new Error(`Unexpected source ${table}`);
    };
    const query = {
      select: (columns: string) => { spec.columns = columns; return query; },
      eq: (field: string, value: unknown) => { spec.filters[field] = value; return query; },
      is: (field: string, value: unknown) => { spec.filters[field] = value; return query; },
      limit: (limit: number) => { spec.limit = limit; return query; },
      then: (resolve: (value: unknown) => unknown, reject?: (error: unknown) => unknown) => execute().then(resolve, reject),
    };
    return query;
  };
  const client = {
    auth: { getUser: async () => ({ data: { user: options.authenticated === false ? null :
      { id: state.userId, email: "synthetic@example.invalid", app_metadata: {}, user_metadata: {} } }, error: null }) },
    rpc: async (name: string) => {
      expect(name).toBe("toro_mcp_memberships_read_v1");
      return { data: state.membership ? [{ id: "membership-1", org_id: ORG, user_id: state.userId,
        status: "active", membership_type: "owner", primary_employee_id: null }] : [],
      error: options.membershipError ? { code: options.membershipError } : null };
    },
    from: (table: string) => build(`public.${table}`),
    schema: (schema: string) => ({ from: (table: string) => build(`${schema}.${table}`) }),
  } as unknown as SupabaseClient;
  return { client, state, queries, reads: () => knowledgeReads };
}

afterEach(() => vi.unstubAllEnvs());

describe("exact scoped knowledge read", () => {
  it("returns the allowed narrative with provenance without leaking auxiliary content", async () => {
    const f = fixture({ rows: [row({ structured_content: { secret: "hidden extract" }, risk_level: "private-note" })] });
    const result = await loadKnowledgeItemWithClient(f.client, request(), { asOf: NOW });
    expect(result.state).toBe("ready");
    if (result.state !== "ready") throw new Error("Expected an authorized item");
    expect(result.item).toMatchObject({ knowledgeKey: "hotel_policy_v1", title: "Hotel policy",
      content: { es: "Política revisada", en: "Reviewed policy" },
      provenance: { sourceSystem: "approved-policy", sourceTable: "policies", sourceRecordId: "policy-v1" },
      verification: { rowStatus: "verified", extractedContent: "not_evaluated" },
      freshness: "unknown", validity: { state: "unknown" }, review: { state: "unknown" } });
    expect(result.coverage).toEqual({ kind: "exact_key", complete: false, limit: 2, returnedCount: 1 });
    expect(JSON.stringify(result)).not.toMatch(/hidden extract|private-note|structured_content|synthetic@example/);
  });

  it("matches canonical GERENCIA audience without case sensitivity", async () => {
    const f = fixture({ roles: ["GERENCIA"], rows: [row({ audience: ["gerencia"], visibility: "public" })] });
    expect((await loadKnowledgeItemWithClient(f.client, request(), { asOf: NOW })).state).toBe("ready");
  });

  it.each([
    [{ authenticated: false }, "unauthenticated"],
    [{ membership: false }, "scope_denied"],
    [{ roles: ["AUDITOR"] }, "scope_denied"],
    [{ roles: ["EMPLEADO"] }, "scope_denied"],
  ] as const)("withholds knowledge before unauthorized context %j", async (options, reason) => {
    const f = fixture(options);
    expect(await loadKnowledgeItemWithClient(f.client, request(), { asOf: NOW })).toMatchObject({ state: "denied", reason });
    expect(f.reads()).toBe(0);
  });

  it("distinguishes unavailable membership RPC from failed authentication", async () => {
    const f = fixture({ membershipError: "PGRST202" });
    expect(await loadKnowledgeItemWithClient(f.client, request(), { asOf: NOW })).toMatchObject({ state: "unavailable", reason: "membership_source_unavailable" });
    expect(f.reads()).toBe(0);
  });

  it.each(["userId", "orgId"] as const)("rejects a different expected %s", async field => {
    const f = fixture(), input = request(); input.expectedContext[field] = OTHER;
    expect(await loadKnowledgeItemWithClient(f.client, input, { asOf: NOW })).toMatchObject({ state: "denied", reason: "scope_denied" });
    expect(f.reads()).toBe(0);
  });

  it.each([null, "", "*", "hotel policy", "x".repeat(201)])("rejects invalid exact lookup %s", async knowledgeKey => {
    const f = fixture();
    expect(await loadKnowledgeItemWithClient(f.client, { ...request(), knowledgeKey } as unknown as ReturnType<typeof request>, { asOf: NOW })).toMatchObject({ state: "denied", reason: "invalid_request" });
    expect(f.reads()).toBe(0);
  });

  it.each([
    [{ id: PROPERTY, org_id: OTHER, deleted_at: null }],
    [{ id: OTHER, org_id: ORG, deleted_at: null }],
    [{ id: PROPERTY, org_id: ORG, deleted_at: "2026-12-01T00:00:00Z" }],
    [],
  ].map(properties => ({ properties })))("withholds knowledge for an unverified property %j", async ({ properties }) => {
    const f = fixture({ properties });
    expect(await loadKnowledgeItemWithClient(f.client, request(), { asOf: NOW })).toMatchObject({ state: "denied", reason: "property_scope_denied" });
    expect(f.reads()).toBe(0);
  });

  it.each([
    { org_id: OTHER }, { property_id: OTHER }, { property_id: null }, { knowledge_key: "another_key" }, { active: false },
  ])("rejects a mismatched source row %j", async change => {
    const f = fixture({ rows: [row(change)] });
    expect(await loadKnowledgeItemWithClient(f.client, request(), { asOf: NOW })).toMatchObject({ state: "denied", reason: "row_scope_denied" });
  });

  it("does not pick the first of ambiguous records", async () => {
    const f = fixture({ rows: [row(), row({ id: OTHER })] });
    expect(await loadKnowledgeItemWithClient(f.client, request(), { asOf: NOW })).toMatchObject({ state: "unavailable", reason: "ambiguous_source" });
  });

  it("does not label an empty RLS result as complete absence", async () => {
    const f = fixture({ rows: [] });
    expect(await loadKnowledgeItemWithClient(f.client, request(), { asOf: NOW })).toMatchObject({ state: "not_visible", reason: "no_visible_match", coverage: { complete: false } });
  });

  it.each([[], null, ["management"], ["TORO"], ["SOBRESITO"], ["admin", "management"], ["admin", 42], ["gerencia"]].map(audience => ({ audience })))("does not invent permission from audience %j", async ({ audience }) => {
    const f = fixture({ rows: [row({ audience })] });
    expect(await loadKnowledgeItemWithClient(f.client, request(), { asOf: NOW })).toMatchObject({ state: "denied", reason: "audience_denied" });
  });

  it.each(["private", "restricted", "unknown", null])("withholds visibility %s", async visibility => {
    const f = fixture({ rows: [row({ visibility })] });
    expect(await loadKnowledgeItemWithClient(f.client, request(), { asOf: NOW })).toMatchObject({ state: "denied", reason: "visibility_denied" });
  });

  it("rechecks revocation after property read before reading narrative", async () => {
    const f = fixture({ afterProperty: state => { state.membership = false; } });
    expect(await loadKnowledgeItemWithClient(f.client, request(), { asOf: NOW })).toMatchObject({ state: "denied", reason: "authorization_changed" });
    expect(f.reads()).toBe(0);
  });

  it.each(["actor", "membership", "role"] as const)("withholds narrative after %s changes during the source read", async change => {
    const f = fixture({ afterKnowledge: state => {
      if (change === "actor") state.userId = OTHER;
      if (change === "membership") state.membership = false;
      if (change === "role") state.roles = ["AUDITOR"];
    } });
    const result = await loadKnowledgeItemWithClient(f.client, request(), { asOf: NOW });
    expect(result).toMatchObject({ state: "denied", reason: "authorization_changed" });
    expect(JSON.stringify(result)).not.toContain("Política revisada");
  });

  it("withholds a row if its property is moved during the source read", async () => {
    const f = fixture({ afterKnowledge: state => { state.properties = [{ id: PROPERTY, org_id: OTHER, deleted_at: null }]; } });
    expect(await loadKnowledgeItemWithClient(f.client, request(), { asOf: NOW })).toMatchObject({ state: "denied", reason: "property_scope_denied" });
  });

  it("does not treat a recent row update as freshness or a row flag as extract acceptance", async () => {
    const f = fixture({ rows: [row({ effective_from: null, effective_to: null, last_verified: "2020-01-01",
      next_review: "2026-12-01", requires_human_verification: true })] });
    expect(await loadKnowledgeItemWithClient(f.client, request(), { asOf: NOW })).toMatchObject({ state: "ready", item: {
      freshness: "unknown", validity: { state: "unknown" }, review: { state: "unknown" },
      verification: { rowStatus: "verified", requiresHumanVerification: true, extractedContent: "not_evaluated" },
    } });
  });

  it.each([
    { effective_to: "2026-12-11" },
    { effective_to: "2026-12-10" },
    { effective_from: "2026-12-12" },
    { next_review: "2026-12-11" },
    { next_review: "2026-12-01" },
    { next_review: "2026-12-20" },
  ])("does not infer an instant or review deadline from DATE fields %j", async change => {
    const f = fixture({ rows: [row(change)] });
    const result = await loadKnowledgeItemWithClient(f.client, request(), { asOf: NOW });
    expect(result).toMatchObject({ state: "ready", item: {
      validity: { state: "unknown", effectiveFrom: change.effective_from ?? "2026-12-01", effectiveTo: change.effective_to ?? "2026-12-31" },
      review: { state: "unknown", nextReviewDate: change.next_review ?? "2026-12-20" },
      verification: { lastVerifiedDate: "2026-12-01" }, freshness: "unknown",
    } });
  });

  it.each(["2026-02-30", "2026-12-11T00:00:00Z"])("rejects a non-DATE value in the calendar source %s", async effective_to => {
    const f = fixture({ rows: [row({ effective_to })] });
    expect(await loadKnowledgeItemWithClient(f.client, request(), { asOf: NOW })).toMatchObject({ state: "unavailable", reason: "malformed_source" });
  });

  it.each([null, {}, [null], [row({ content_es: { secret: true } })], [row({ next_review: "not a date" })]].map(rows => ({ rows })))("rejects malformed source shape %j", async ({ rows }) => {
    const f = fixture({ rows });
    expect(await loadKnowledgeItemWithClient(f.client, request(), { asOf: NOW })).toMatchObject({ state: "unavailable", reason: "malformed_source" });
  });

  it.each(["42501", "PGRST106", "PGRST205", "XX000"])("reports source code %s without raw details", async sourceError => {
    const f = fixture({ sourceError });
    const result = await loadKnowledgeItemWithClient(f.client, request(), { asOf: NOW });
    expect(result).toMatchObject({ state: "unavailable", reason: sourceError === "42501" ? "source_access_denied" : "source_unavailable" });
    expect(JSON.stringify(result)).not.toMatch(/secret|SQL/);
  });

  it("handles thrown source failures without raw details", async () => {
    const f = fixture({ throwSource: true });
    expect(await loadKnowledgeItemWithClient(f.client, request(), { asOf: NOW })).toMatchObject({ state: "unavailable", reason: "source_unavailable" });
  });
});
