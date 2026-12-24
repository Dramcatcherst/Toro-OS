// Planning only: the runtime must independently authorize any eventual effect.
type Scope = { orgId: string; scopeRef: string; actorRef: string };
type SessionContext = Scope & {
  provider: string;
  bindingRef: string;
  allocationRef: string;
  quotaScopeRef: string;
  environment: "production" | "qa" | "preview" | "local";
  policyRevision: string;
  authorityRef: string;
  permissionRef: string;
  privacy: "public" | "internal" | "restricted" | "personal";
};
export type ToolSessionCandidate = SessionContext & {
  taskRef: string;
  runRef: string;
  actionRef: string;
  state: "ready" | "blocked" | "verified" | "uncertain";
  authority: "L0" | "L1" | "L2" | "L3" | "L4";
  effect: "read" | "write" | "send" | "prepare";
  priority: "P0" | "P1" | "P2" | "P3";
  createdAtMs: number;
  deadlineAtMs?: number;
  calls: number;
  durationMs: number;
  dependenciesReady: boolean;
  safetyCritical: boolean;
};
type Limits = {
  calls: number;
  durationMs: number;
  reservedCalls: number;
  reservedDurationMs: number;
  maxCandidates: number;
};
type Coverage = { kind: "bounded" | "partial"; scanned: number };
export type ToolSessionPlanInput = Scope & {
  // Caller supplies the verified allocation and strictest observed provider ceiling.
  allocationRef: string;
  asOfMs: number;
  coverage: Coverage;
  limits: Limits;
  attestations: ReadonlyArray<SessionContext & { expiresAtMs: number; actions: readonly string[] }>;
  candidates: readonly ToolSessionCandidate[];
};
type AgendaItem = Pick<ToolSessionCandidate, "taskRef" | "runRef" | "actionRef" | "createdAtMs" | "deadlineAtMs" | "calls" | "durationMs">;
type Group = { context: SessionContext; items: AgendaItem[] };
type Reason = "invalid" | "duplicate_run" | "already_verified" | "uncertain" | "blocked" |
  "dependency" | "not_read_only" | "preflight_missing" | "preflight_expiring" | "allocation_mismatch" | "capacity";
export type ToolSessionPlanResult = {
  status: "planned" | "invalid_input";
  coverage: Coverage | null;
  groups: Group[];
  order: string[];
  excluded: { runRef?: string; reason: Reason }[];
  outsideScope: number;
  estimated: { calls: number; durationMs: number };
};
const nonnegative = (n: number) => Number.isSafeInteger(n) && n >= 0;
const positive = (n: number) => nonnegative(n) && n > 0;
const ref = (v: string) => typeof v === "string" && v.length > 0 && v.length < 257 &&
  v === v.trim() && Array.from(v).every(c => c.charCodeAt(0) > 31 && c.charCodeAt(0) !== 127);
const textOrder = (a: string,b: string) => a < b ? -1 : a > b ? 1 : 0;
const scoped = (a: Scope,b: Scope) => a.orgId === b.orgId && a.scopeRef === b.scopeRef && a.actorRef === b.actorRef;
const ctx = (a: SessionContext): SessionContext => ({
  orgId: a.orgId, scopeRef: a.scopeRef, actorRef: a.actorRef, provider: a.provider,
  bindingRef: a.bindingRef, allocationRef: a.allocationRef, quotaScopeRef: a.quotaScopeRef,
  environment: a.environment, policyRevision: a.policyRevision,
  authorityRef: a.authorityRef, permissionRef: a.permissionRef, privacy: a.privacy,
});
const validContext = (a: SessionContext) => Object.values(ctx(a)).every(ref) &&
  ["production","qa","preview","local"].includes(a.environment) &&
  ["public","internal","restricted","personal"].includes(a.privacy);
const key = (a: SessionContext) => JSON.stringify(ctx(a));
const priorities = ["P0","P1","P2","P3"] as const;

export function buildToolSessionPlan(input: ToolSessionPlanInput): ToolSessionPlanResult {
  const result: ToolSessionPlanResult = {
    status:"invalid_input",coverage:null,groups:[],order:[],excluded:[],outsideScope:0,
    estimated:{calls:0,durationMs:0},
  };
  if (!input || !input.limits || !input.coverage || !nonnegative(input.asOfMs) ||
      !ref(input.orgId) || !ref(input.scopeRef) || !ref(input.actorRef) || !ref(input.allocationRef) ||
      !Array.isArray(input.candidates) || !Array.isArray(input.attestations) ||
      !["bounded","partial"].includes(input.coverage.kind) ||
      !nonnegative(input.coverage.scanned) || input.coverage.scanned < input.candidates.length) return result;
  const { calls,durationMs,reservedCalls,reservedDurationMs,maxCandidates } = input.limits;
  if (!positive(calls) || !positive(durationMs) || !positive(maxCandidates) ||
      !nonnegative(reservedCalls) || reservedCalls > calls ||
      !nonnegative(reservedDurationMs) || reservedDurationMs > durationMs) return result;

  result.status = "planned";
  result.coverage = {kind:input.coverage.kind,scanned:input.coverage.scanned};
  const admittedActions = new Map<string, { actions: Set<string>; expiresAtMs: number }>();
  for (const row of input.attestations) {
    if (!row || !scoped(row,input) || row.allocationRef !== input.allocationRef || !validContext(row) ||
        !positive(row.expiresAtMs) || row.expiresAtMs <= input.asOfMs ||
        !Array.isArray(row.actions) || !row.actions.every(ref)) continue;
    const k = key(row);
    // Conflicting observations of the same preflight cannot widen action scope.
    const prev = admittedActions.get(k);
    admittedActions.set(k, {
      actions: new Set(row.actions.filter((action: string) => !prev || prev.actions.has(action))),
      // A longer overlapping observation cannot extend a shorter valid authorization.
      expiresAtMs: prev ? Math.min(prev.expiresAtMs, row.expiresAtMs) : row.expiresAtMs,
    });
  }

  const scopedRows: ToolSessionCandidate[] = input.candidates.filter((row: ToolSessionCandidate) => {
    if (!row) { result.excluded.push({reason:"invalid"}); return false; }
    if (!scoped(row,input)) { result.outsideScope++; return false; }
    return true;
  });
  const repetitions = new Map<string,number>();
  for (const row of scopedRows) repetitions.set(row.runRef,(repetitions.get(row.runRef) ?? 0) + 1);
  const reject = (row: ToolSessionCandidate, reason: Reason) => {
    result.excluded.push(ref(row.runRef) ? {runRef:row.runRef,reason} : {reason});
  };
  const ready: ToolSessionCandidate[] = [];
  for (const row of scopedRows) {
    if (!validContext(row) || !ref(row.taskRef) || !ref(row.runRef) || !ref(row.actionRef) ||
        !nonnegative(row.createdAtMs) || row.createdAtMs > input.asOfMs ||
        (row.deadlineAtMs !== undefined && (!nonnegative(row.deadlineAtMs) || row.deadlineAtMs < row.createdAtMs)) ||
        typeof row.safetyCritical !== "boolean" || typeof row.dependenciesReady !== "boolean" ||
        !nonnegative(row.calls) || !positive(row.durationMs) || !priorities.includes(row.priority) ||
        !["ready","blocked","verified","uncertain"].includes(row.state)) { reject(row,"invalid"); continue; }
    if ((repetitions.get(row.runRef) ?? 0) > 1) { reject(row,"duplicate_run"); continue; }
    if (row.state === "verified") { reject(row,"already_verified"); continue; }
    if (row.state === "uncertain" || row.state === "blocked") { reject(row,row.state); continue; }
    if (!row.dependenciesReady) { reject(row,"dependency"); continue; }
    if (row.effect !== "read" || (row.authority !== "L0" && row.authority !== "L1")) {
      reject(row,"not_read_only"); continue;
    }
    if (row.allocationRef !== input.allocationRef) { reject(row,"allocation_mismatch"); continue; }
    if (!admittedActions.get(key(row))?.actions.has(row.actionRef)) { reject(row,"preflight_missing"); continue; }
    ready.push(row);
  }
  // The authorized session window includes its reserved verification time.
  // Only a deadline whose latest start falls within that window may outrank
  // current priority. A distant date alone does not make work urgent.
  const sessionEnd = BigInt(input.asOfMs) + BigInt(durationMs);
  const effectiveDeadline = (row: ToolSessionCandidate) => row.deadlineAtMs !== undefined &&
    BigInt(row.deadlineAtMs) - BigInt(row.durationMs) <= sessionEnd;
  ready.sort((a,b) => {
    const aDue = effectiveDeadline(a), bDue = effectiveDeadline(b);
    return Number(b.safetyCritical) - Number(a.safetyCritical) || Number(bDue) - Number(aDue) ||
      (aDue && bDue ? a.deadlineAtMs! - b.deadlineAtMs! : 0) ||
      priorities.indexOf(a.priority) - priorities.indexOf(b.priority) ||
      a.createdAtMs - b.createdAtMs || textOrder(a.runRef,b.runRef);
  });
  const groups = new Map<string,Group>();
  for (const row of ready) {
    if (result.order.length >= maxCandidates ||
        row.calls > calls - reservedCalls - result.estimated.calls ||
        row.durationMs > durationMs - reservedDurationMs - result.estimated.durationMs) {
      reject(row,"capacity");
      continue;
    }
    const k = key(row);
    const preflight = admittedActions.get(k);
    // Sequential agenda estimates are not execution permission. Exclude an action
    // that cannot finish inside the observed preflight window, without consuming
    // capacity or blocking independent work. The runtime must revalidate at use.
    const estimatedEnd = BigInt(input.asOfMs) + BigInt(result.estimated.durationMs) + BigInt(row.durationMs);
    if (!preflight || estimatedEnd > BigInt(preflight.expiresAtMs)) {
      reject(row,"preflight_expiring");
      continue;
    }
    const group: Group = groups.get(k) ?? {context:ctx(row),items:[]};
    group.items.push({
      taskRef:row.taskRef,runRef:row.runRef,actionRef:row.actionRef,createdAtMs:row.createdAtMs,
      ...(row.deadlineAtMs === undefined ? {} : {deadlineAtMs:row.deadlineAtMs}),
      calls:row.calls,durationMs:row.durationMs,
    });
    groups.set(k,group);
    result.order.push(row.runRef);
    result.estimated.calls += row.calls;
    result.estimated.durationMs += row.durationMs;
  }
  result.groups = [...groups.values()];
  result.excluded.sort((a,b) => textOrder(a.reason,b.reason) || textOrder(a.runRef ?? "",b.runRef ?? ""));
  return result;
}
