import assert from "node:assert/strict";
import { test } from "vitest";
import { buildToolSessionPlan, type ToolSessionPlanInput, type ToolSessionCandidate } from "./tool-session-plan";

const before = 10_000;
const scope = { orgId: "org-test", scopeRef: "site-test", actorRef: "actor-test" };
const a = {
  ...scope, allocationRef: "allocation-a", quotaScopeRef: "quota-native-a", provider: "alegra", bindingRef: "read-account-a", environment: "qa" as const,
  policyRevision: "policy-1", authorityRef: "verified-authority-1", permissionRef: "read-invoices",
  privacy: "restricted" as const,
};
const b = { ...a, bindingRef: "read-account-b" };
const c = { ...a, permissionRef: "read-payments" };
const make = (id: string, changes: Partial<ToolSessionCandidate> = {}): ToolSessionCandidate => ({
  ...a, taskRef: "task-" + id, runRef: "run-" + id, actionRef: "read", state: "ready",
  authority: "L1", effect: "read", priority: "P1", createdAtMs: 100, calls: 1, durationMs: 200,
  dependenciesReady: true, safetyCritical: false, ...changes,
});
const plan = (items: ToolSessionCandidate[], changes: Partial<ToolSessionPlanInput> = {}) =>
  buildToolSessionPlan({
    ...scope, allocationRef: "allocation-a", asOfMs: before, coverage: { kind: "bounded", scanned: items.length },
    limits: { calls: 10, durationMs: 10_000, reservedCalls: 1, reservedDurationMs: 500, maxCandidates: 30 },
    attestations: [a,b,c].map(x => ({ ...x, expiresAtMs: before + 1000, actions: ["read"] })),
    candidates: items, ...changes,
  });

test("groups compatible tasks without reparenting or losing coverage", () => {
  const r = plan([make("1"), make("2")]);
  assert.equal(r.groups.length, 1);
  assert.deepEqual(r.groups[0]?.items.map(x=>[x.taskRef,x.runRef]), [["task-1","run-1"],["task-2","run-2"]]);
  assert.deepEqual(r.coverage,{kind:"bounded",scanned:2});
});
test("partitions by account and permission, not provider alone", () => {
  assert.equal(plan([make("1"),make("2",b),make("3",c)]).groups.length,3);
});
test("does not leak IDs from another scope or actor", () => {
  const r=plan([make("private",{scopeRef:"other"}),make("private2",{actorRef:"other"})]);
  assert.equal(r.outsideScope,2);
  assert.match(JSON.stringify(r), /"outsideScope":2/);
  assert.doesNotMatch(JSON.stringify(r), /private|other/);
});
test("does not admit a verified or uncertain run", () => {
  const r=plan([make("1",{state:"verified"}),make("2",{state:"uncertain"})]);
  assert.equal(r.groups.length,0);
  assert.deepEqual(r.excluded.map(x=>x.reason).sort(),["already_verified","uncertain"]);
});
test("requires full binding authority and current preflight", () => {
  assert.equal(plan([make("1",{authorityRef:"missing"})]).excluded[0]?.reason,"preflight_missing");
  assert.equal(plan([make("2")],{attestations:[{...a,expiresAtMs:before,actions:["read"]}]}).excluded[0]?.reason,"preflight_missing");
  assert.equal(plan([make("3",{bindingRef:""})]).excluded[0]?.reason,"invalid");
});
test("does not treat app scope as permission to run an action", () => {
  assert.equal(plan([make("1",{actionRef:"not-approved"})]).excluded[0]?.reason,"preflight_missing");
  assert.equal(plan([make("2",{effect:"write",authority:"L3"})]).excluded[0]?.reason,"not_read_only");
});
test("prioritizes safety, effective deadlines, priority and same-priority age globally", () => {
  const r=plan([make("new",{createdAtMs:1000}),make("old"),make("urgent",{deadlineAtMs:before+30}),
    make("life",{safetyCritical:true,...b}),make("p0",{priority:"P0"})]);
  assert.deepEqual(r.order,["run-life","run-urgent","run-p0","run-old","run-new"]);
});
test("a distant low-priority deadline does not consume the only slot ahead of undated P0 work", () => {
  const r = plan([
    make("p0", {priority:"P0"}),
    make("next-year", {priority:"P3",deadlineAtMs:before+365*24*60*60*1000}),
  ], {limits:{calls:10,durationMs:10_000,reservedCalls:1,reservedDurationMs:500,maxCandidates:1}});
  assert.deepEqual(r.order,["run-p0"]);
  assert.deepEqual(r.excluded,[{runRef:"run-next-year",reason:"capacity"}]);
});
test("a distant deadline does not starve older work of the same priority", () => {
  const r = plan([
    make("old", {createdAtMs:0}),
    make("new", {createdAtMs:before-1,deadlineAtMs:before+365*24*60*60*1000}),
  ], {limits:{calls:10,durationMs:10_000,reservedCalls:1,reservedDurationMs:500,maxCandidates:1}});
  assert.deepEqual(r.order,["run-old"]);
  assert.deepEqual(r.excluded,[{runRef:"run-new",reason:"capacity"}]);
});
test("deadline urgency uses the authorized session window and action duration instead of a fixed threshold", () => {
  for (const [sessionDurationMs, actionDurationMs, deadlineAtMs, expected] of [
    [1000,200,11_200,"run-deadline"],
    [1000,200,11_201,"run-p0"],
    [5000,200,15_200,"run-deadline"],
    [5000,200,15_201,"run-p0"],
    [1000,100,11_100,"run-deadline"],
    [1000,100,11_101,"run-p0"],
  ] as const) {
    const r = plan([
      make("p0", {priority:"P0"}),
      make("deadline", {priority:"P3",deadlineAtMs,durationMs:actionDurationMs}),
    ], {limits:{calls:10,durationMs:sessionDurationMs,reservedCalls:1,reservedDurationMs:500,maxCandidates:1}});
    assert.deepEqual(r.order,[expected], `deadline ${deadlineAtMs}`);
  }
});
test("applies shared ceilings and leaves room for verification", () => {
  const r=plan([make("1"),make("2",b),make("3")],{limits:{calls:3,reservedCalls:1,durationMs:1400,reservedDurationMs:1000,maxCandidates:30}});
  assert.deepEqual(r.order,["run-1","run-2"]);
  assert.equal(r.excluded[0]?.reason,"capacity");
});
test("independent work continues when dependencies are missing", () => {
  const r=plan([make("1",{dependenciesReady:false}),make("2")]);
  assert.deepEqual(r.order,["run-2"]);
  assert.equal(r.excluded[0]?.reason,"dependency");
});
test("conflicting duplicates are not eligible and permutation does not change useful order", () => {
  const x=[make("1"),make("2"),make("1",b),make("3")];
  const r=plan(x);
  assert.deepEqual(r.order,["run-2","run-3"]);
  assert.equal(r.excluded.filter(y=>y.reason==="duplicate_run").length,2);
  assert.deepEqual(r,plan([...x].reverse()));
});
test("malformed numeric limits and inconsistent coverage fail closed", () => {
  assert.equal(plan([make("1")],{coverage:{kind:"bounded",scanned:0}}).status,"invalid_input");
  assert.equal(plan([make("1")],{limits:{calls:Infinity,reservedCalls:1,durationMs:1000,reservedDurationMs:1,maxCandidates:30}}).status,"invalid_input");
  assert.equal(plan([make("1",{calls:-1})]).excluded[0]?.reason,"invalid");
});
test("no raw provider payload or capabilities escape via extra fields", () => {
  const r=plan([{...make("1"), credentials:"do-not-project", payload:{data:"private-test"}} as ToolSessionCandidate]);
  assert.doesNotMatch(JSON.stringify(r),/do-not-project|private-test/);
});

test("overlapping preflights can never union incompatible actions", () => {
  const r = plan([make("1")], {
    attestations: [
      {...a,expiresAtMs:before+1000,actions:["read"]},
      {...a,expiresAtMs:before+1000,actions:["another"]},
    ],
  });
  assert.deepEqual(r.order,[]);
  assert.equal(r.excluded[0]?.reason,"preflight_missing");
});

test("uses one allocation and separates independent quota contexts", () => {
  const otherQuota = {...a,quotaScopeRef:"quota-native-b"};
  const otherAllocation = {...a,allocationRef:"allocation-b"};
  const r = plan([make("1"),make("2",otherQuota),make("3",otherAllocation)], {
    attestations:[a,otherQuota,otherAllocation].map(x=>({...x,expiresAtMs:before+1000,actions:["read"]})),
  });
  assert.equal(r.groups.length,2);
  assert.deepEqual(r.order,["run-1","run-2"]);
  assert.equal(r.excluded[0]?.reason,"allocation_mismatch");
});

test("does not plan a read beyond its authorization window or waste capacity on it", () => {
  const r = plan([make("1"), make("2"), make("3",b)], {
    attestations:[
      {...a,expiresAtMs:before+250,actions:["read"]},
      {...b,expiresAtMs:before+1000,actions:["read"]},
    ],
  });
  assert.deepEqual(r.order,["run-1","run-3"]);
  assert.deepEqual(r.excluded,[{runRef:"run-2",reason:"preflight_expiring"}]);
  assert.deepEqual(r.estimated,{calls:2,durationMs:400});
});

test("overlapping current preflights use the shortest validity regardless of order", () => {
  const observations = [
    {...a,expiresAtMs:before+1000,actions:["read"]},
    {...a,expiresAtMs:before+199,actions:["read"]},
  ];
  const r = plan([make("1")],{attestations:observations});
  assert.deepEqual(r.order,[]);
  assert.deepEqual(r.excluded,[{runRef:"run-1",reason:"preflight_expiring"}]);
  assert.deepEqual(plan([make("1")],{attestations:[...observations].reverse()}),r);
});

test("distinguishes an estimated end at expiry from an end after expiry", () => {
  const attestations=[{...a,expiresAtMs:before+200,actions:["read"]}];
  assert.deepEqual(plan([make("1")],{attestations}).order,["run-1"]);
  assert.equal(plan([make("1",{durationMs:201})],{attestations}).excluded[0]?.reason,"preflight_expiring");
});

test("does not overflow arithmetic when planning near the maximum safe timestamp", () => {
  const asOfMs=Number.MAX_SAFE_INTEGER-10;
  const r=plan([make("1",{durationMs:20})],{
    asOfMs,attestations:[{...a,expiresAtMs:Number.MAX_SAFE_INTEGER,actions:["read"]}],
  });
  assert.deepEqual(r.excluded,[{runRef:"run-1",reason:"preflight_expiring"}]);
});
