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


// TORO_100_REGRESSION_20261213: bounded, synthetic acceptance matrix.
// 100 independent cases for the existing U1 planner; no live account,
// provider call, permission grant, worker claim, or production acceptance.
const matrixRows = () => [make("1"),make("2"),make("3"),make("4")];
const normalLimits = {calls:10,durationMs:10000,reservedCalls:1,reservedDurationMs:500,maxCandidates:30};
const scopeCases: [string, Partial<ToolSessionCandidate>, string][] = [
  ["org",{orgId:"foreign"},"outside"],
  ["scope",{scopeRef:"foreign"},"outside"],
  ["actor",{actorRef:"foreign"},"outside"],
  ["allocation",{allocationRef:"foreign"},"allocation_mismatch"],
  ["binding",{bindingRef:"foreign"},"preflight_missing"],
  ["provider",{provider:"foreign"},"preflight_missing"],
  ["quota",{quotaScopeRef:"foreign"},"preflight_missing"],
  ["environment",{environment:"preview"},"preflight_missing"],
  ["policy",{policyRevision:"foreign"},"preflight_missing"],
  ["permission",{permissionRef:"foreign"},"preflight_missing"],
];
for (const [name,change,expected] of scopeCases) {
  test("matrix 01 scope: "+name, () => {
    const r=plan([make("1",change)]);
    assert.deepEqual(r.order,[]);
    if (expected==="outside") {
      assert.equal(r.outsideScope,1);
      assert.deepEqual(r.excluded,[]);
      assert.doesNotMatch(JSON.stringify(r),/foreign|run-1|task-1/);
    } else {
      assert.deepEqual(r.excluded,[{runRef:"run-1",reason:expected}]);
    }
  });
}

const referenceCases: [string,Partial<ToolSessionCandidate>][] = [
  ["empty task",{taskRef:""}],["empty run",{runRef:""}],["empty action",{actionRef:""}],
  ["leading space",{taskRef:" task"}],["trailing space",{actionRef:"read "}],
  ["control LF",{runRef:"run\nbad"}],["control NUL",{taskRef:"a\u0000b"}],
  ["control DEL",{actionRef:"a\u007fb"}],["oversize",{bindingRef:"x".repeat(257)}],
  ["empty authority",{authorityRef:""}],
];
for (const [name,change] of referenceCases) {
  test("matrix 02 reference: "+name,()=>{
    const r=plan([make("1",change)]);
    assert.deepEqual(r.order,[]);
    assert.equal(r.excluded[0]?.reason,"invalid");
    assert.deepEqual(r.estimated,{calls:0,durationMs:0});
  });
}

const effectCases: [ToolSessionCandidate["effect"],ToolSessionCandidate["authority"],boolean][] = [
  ["read","L0",true],["read","L1",true],["read","L2",false],["read","L3",false],["read","L4",false],
  ["write","L0",false],["write","L1",false],["send","L0",false],["send","L1",false],["prepare","L1",false],
];
for (const [effect,authority,accepted] of effectCases) {
  test("matrix 03 authority: "+effect+" "+authority,()=>{
    const r=plan([make("1",{effect,authority})]);
    assert.deepEqual(r.order,accepted?["run-1"]:[]);
    assert.equal(r.excluded[0]?.reason,accepted?undefined:"not_read_only");
  });
}

const stateCases: [string,Partial<ToolSessionCandidate>,string|undefined][] = [
  ["blocked ready",{state:"blocked"},"blocked"],
  ["blocked dependency",{state:"blocked",dependenciesReady:false},"blocked"],
  ["uncertain ready",{state:"uncertain"},"uncertain"],
  ["uncertain dependency",{state:"uncertain",dependenciesReady:false},"uncertain"],
  ["verified ready",{state:"verified"},"already_verified"],
  ["verified dependency",{state:"verified",dependenciesReady:false},"already_verified"],
  ["ready blocked dependency",{dependenciesReady:false},"dependency"],
  ["ready satisfied",{},undefined],
  ["invalid state",{state:"unknown" as ToolSessionCandidate["state"]},"invalid"],
  ["invalid dependency",{dependenciesReady:null as unknown as boolean},"invalid"],
];
for (const [name,change,expected] of stateCases) {
  test("matrix 04 disposition: "+name,()=>{
    const r=plan([make("1",change),make("2")]);
    assert.deepEqual(r.order,expected?["run-2"]:["run-1","run-2"]);
    assert.equal(r.excluded[0]?.reason,expected);
  });
}

for (const horizon of [0,1,199,200,201,399,400,401,599,600]) {
  test("matrix 05 expiry horizon: "+horizon,()=>{
    const r=plan(matrixRows().slice(0,3),{attestations:[{...a,expiresAtMs:before+horizon,actions:["read"]}]});
    const accepted=Math.min(3,Math.floor(horizon/200));
    assert.equal(r.order.length,accepted);
    assert.equal(r.estimated.durationMs,accepted*200);
    assert.equal(r.excluded.length,3-accepted);
    assert.ok(r.excluded.every(x=>x.reason===(horizon===0?"preflight_missing":"preflight_expiring")));
  });
}

const capacityCases: [number,number,number,number,number,number][] = [
  [1,1,2000,0,10,0],[2,1,2000,0,10,1],[3,1,2000,0,10,2],
  [10,0,200,200,10,0],[10,0,399,200,10,0],[10,0,400,200,10,1],
  [10,0,599,200,10,1],[10,0,600,200,10,2],[10,0,2000,0,1,1],[10,0,2000,0,3,3],
];
for (const [calls,reservedCalls,durationMs,reservedDurationMs,maxCandidates,accepted] of capacityCases) {
  test("matrix 06 shared capacity: "+[calls,reservedCalls,durationMs,reservedDurationMs,maxCandidates].join("/"),()=>{
    const r=plan(matrixRows(),{limits:{calls,reservedCalls,durationMs,reservedDurationMs,maxCandidates}});
    assert.equal(r.order.length,accepted);
    assert.equal(r.estimated.calls,accepted);
    assert.equal(r.estimated.durationMs,accepted*200);
    assert.equal(r.excluded.length,4-accepted);
    assert.ok(r.excluded.every(x=>x.reason==="capacity"));
  });
}

const inputCases: [string,Partial<ToolSessionPlanInput>][] = [
  ["negative time",{asOfMs:-1}],["infinite time",{asOfMs:Infinity}],
  ["blank scope",{scopeRef:""}],["blank allocation",{allocationRef:""}],
  ["negative scanned",{coverage:{kind:"bounded",scanned:-1}}],
  ["under-counted coverage",{coverage:{kind:"partial",scanned:0}}],
  ["unknown coverage",{coverage:{kind:"unknown" as "bounded",scanned:1}}],
  ["zero call ceiling",{limits:{...normalLimits,calls:0}}],
  ["zero candidate ceiling",{limits:{...normalLimits,maxCandidates:0}}],
  ["excess reservation",{limits:{...normalLimits,reservedDurationMs:normalLimits.durationMs+1}}],
];
for (const [name,change] of inputCases) {
  test("matrix 07 malformed input: "+name,()=>{
    const r=plan([make("1")],change);
    assert.equal(r.status,"invalid_input");
    assert.equal(r.coverage,null);
    assert.deepEqual(r.order,[]);
    assert.deepEqual(r.estimated,{calls:0,durationMs:0});
  });
}

for (let position=0;position<5;position++) {
  for (const reverse of [false,true]) {
    test("matrix 08 replay permutation: "+position+"/"+reverse,()=>{
      const original=[make("dup"),make("safe",{safetyCritical:true}),make("dup",b),make("p0",{priority:"P0"}),make("done",{state:"verified"})];
      const rotated=[...original.slice(position),...original.slice(0,position)];
      const r=plan(reverse?rotated.reverse():rotated);
      assert.deepEqual(r,plan(original));
      assert.deepEqual(r.order,["run-safe","run-p0"]);
      assert.equal(r.excluded.filter(x=>x.reason==="duplicate_run").length,2);
      assert.equal(r.excluded.filter(x=>x.reason==="already_verified").length,1);
    });
  }
}

const validObservation={...a,expiresAtMs:before+1000,actions:["read"]};
const preflightCases: [string,ToolSessionPlanInput["attestations"]][] = [
  ["authority mismatch",[{...validObservation,authorityRef:"other"}]],
  ["privacy mismatch",[{...validObservation,privacy:"personal"}]],
  ["no actions",[{...validObservation,actions:[]}]],
  ["malformed actions",[{...validObservation,actions:["read",""]}]],
  ["expired",[{...validObservation,expiresAtMs:before-1}]],
  ["different actor",[{...validObservation,actorRef:"other"}]],
  ["different allocation",[{...validObservation,allocationRef:"other"}]],
  ["invalid expiration",[{...validObservation,expiresAtMs:-1}]],
  ["different binding",[{...validObservation,bindingRef:"other"}]],
  ["conflicting actions",[validObservation,{...validObservation,actions:["other"]}]],
];
for (const [name,attestations] of preflightCases) {
  test("matrix 09 preflight: "+name,()=>{
    const r=plan([make("1")],{attestations});
    assert.deepEqual(r.order,[]);
    assert.deepEqual(r.excluded,[{runRef:"run-1",reason:"preflight_missing"}]);
  });
}

const priorityCases: [string,Partial<ToolSessionCandidate>,Partial<ToolSessionCandidate>,string][] = [
  ["safety before due",{safetyCritical:true,priority:"P3"},{deadlineAtMs:before,priority:"P0"},"run-1"],
  ["due before P0",{priority:"P0"},{deadlineAtMs:before+1,priority:"P3"},"run-2"],
  ["earliest due",{deadlineAtMs:before+100},{deadlineAtMs:before+10},"run-2"],
  ["P0 before P1",{priority:"P0"},{priority:"P1"},"run-1"],
  ["P1 before P2",{priority:"P2"},{priority:"P1"},"run-2"],
  ["P2 before P3",{priority:"P3"},{priority:"P2"},"run-2"],
  ["age before lex",{createdAtMs:200},{createdAtMs:100},"run-2"],
  ["lex tie",{createdAtMs:100},{createdAtMs:100},"run-1"],
  ["distant deadline",{priority:"P0"},{priority:"P3",deadlineAtMs:before+50000},"run-1"],
  ["exact latest start",{priority:"P0"},{priority:"P3",deadlineAtMs:before+normalLimits.durationMs+200},"run-2"],
];
for (const [name,first,second,expected] of priorityCases) {
  test("matrix 10 priority: "+name,()=>{
    const r=plan([make("2",second),make("1",first)],{limits:{...normalLimits,maxCandidates:1}});
    assert.deepEqual(r.order,[expected]);
    assert.equal(r.excluded[0]?.reason,"capacity");
  });
}
