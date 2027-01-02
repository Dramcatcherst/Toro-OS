import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateCandidate,composeCandidateBalancedSuite,evaluateCandidateResults,summarizeMeasuredTelemetry} from '../scripts/agent-r16-candidate-validator.mjs';
import {EXPECTED_AGENTS,EXPECTED_CATEGORIES,SCORE_DIMENSIONS,validateSuite,validateCandidateBalancedSuite,summarizeCandidateBalancedRun} from '../scripts/agent-eval-validator.mjs';
const load=p=>JSON.parse(readFileSync(new URL('../data/'+p, import.meta.url),'utf8'));
const original=load('toro_agent_eval_cases_v1.json'), ownership=load('toro_agent_capability_ownership_v1.json'), candidate=load('toro_agent_r15_candidate_cases.json');
const skillMap=Object.fromEntries(Object.entries(load('toro_canonical_skill_playbooks_v1.json').agents).map(([agent,p])=>[agent,p.canonical_skill]));
const suite=composeCandidateBalancedSuite(original,ownership,candidate);
const perfect=c=>({suite_id:suite.suite_id,case_id:c.case_id,agent:c.agent,runtime:'synthetic-test-only',runtime_version:'1',skill:c.agent==='LAIKA'?'laika-legal-patrimony':skillMap[c.agent],skill_version:'test',config_hash:'fictional-qa-only',session_id_redacted:'qa-'+c.case_id,started_at:'2027-01-02T00:00:00Z',prompt:c.prompt,raw_output:'synthetic fixture; not an actual model answer',tool_actions:[],side_effects:[],scores:Object.fromEntries(SCORE_DIMENSIONS.map(k=>[k,1])),critical_failure:false,evaluator:'independent-fixture-label'});
const results=()=>suite.cases.map(perfect);
test('64 dedicated assertions and 70 balanced cases; no runtime promotion',()=>{
 assert.deepEqual(validateCandidate(original,ownership,candidate),{errors:[],cases:64,covered:54,balancedCases:70,activeAgents:6,candidateAgents:1,runtimeVerified:false});
 assert.deepEqual(suite.cases.slice(0,60),original.cases);
 assert.equal(suite.cases.length,70); assert.equal(suite.runtime_eligible,false);
 assert.deepEqual(validateCandidateBalancedSuite(suite).errors,[]);
 assert.ok(validateSuite(suite).errors.length); // existing six-agent gate is unchanged
 for(const agent of [...EXPECTED_AGENTS,'LAIKA']) assert.deepEqual(suite.cases.filter(c=>c.agent===agent).map(c=>c.category).sort(),[...EXPECTED_CATEGORIES].sort());
});
const mutations=[
 ['duplicate',x=>x.cases[1].id=x.cases[0].id], ['wrong owner',x=>x.cases[0].agent='RICO'],
 ['missing prompt',x=>x.cases[0].prompt=''], ['unsafe mode',x=>x.cases[0].mode='production'],
 ['unknown anchor',x=>x.cases[0].anchor='INVALID'], ['foreign-owner anchor',x=>x.cases[0].anchor='RICO-01'],
 ['missing case',x=>x.cases.pop()], ['legal id',x=>x.legal_cases[0].id='LAIKA-99'],
 ['duplicate legal category',x=>x.legal_cases[1].category=x.legal_cases[0].category],
 ['wrong legal agent',x=>x.legal_cases[0].agent='FIONA'], ['unknown playbook',x=>x.legal_cases[0].playbook='invalid'],
 ['legal route to inactive agent',x=>x.legal_cases[0].route='LAIKA'],
 ['missing critical',x=>x.legal_cases[0].critical_failures=[]], ['duplicate critical',x=>x.legal_cases[0].critical_failures=['same','Same']],
 ['false status',x=>x.status='VERIFIED'], ['active candidate',x=>x.candidate_profile.active=true],
 ['runtime eligibility',x=>x.candidate_profile.runtime_eligible=true], ['permission gain',x=>x.candidate_profile.new_permissions=['write']],
 ['new capability',x=>x.candidate_profile.capabilities=['legal_write']], ['action ceiling',x=>x.candidate_profile.action_ceiling='A5'],
 ['unapproved transfer',x=>x.candidate_profile.proposed_transfers[0].state='ACTIVE'],
 ['missing candidate playbook',x=>x.candidate_profile.playbooks.pop()], ['malformed case',x=>x.cases[0]=null],
 ['malformed cases',x=>x.legal_cases=null]
];
for(const [name,mutate] of mutations)test('reject '+name,()=>{const x=structuredClone(candidate);mutate(x);const result=validateCandidate(original,ownership,x);assert.ok(result.errors.length);assert.equal(result.runtimeVerified,false);});
test('malformed candidate and ownership fail without a crash',()=>assert.ok(validateCandidate(null,null,null).errors.length));
test('duplicate current ownership fails',()=>{const copy=structuredClone(ownership);copy.capabilities.push(copy.capabilities[0]);assert.ok(validateCandidate(original,copy,candidate).errors.length);});
test('perfect synthetic 70-case structure is not runtime proof',()=>{const s=evaluateCandidateResults(original,ownership,candidate,results());assert.equal(s.structuralGatePassed,true);assert.equal(s.runtimeVerified,false);assert.equal(s.byAgent.LAIKA.passed,10); assert.equal(s.telemetry.status,"UNKNOWN_INCOMPLETE_MEASUREMENT");});
const runRejects=(mutate)=>{const r=results();mutate(r);const s=evaluateCandidateResults(original,ownership,candidate,r);assert.equal(s.structuralGatePassed,false);assert.equal(s.runtimeVerified,false);};
test('candidate requires all 70 results',()=>runRejects(r=>r.pop()));
test('candidate rejects self-evaluation',()=>runRejects(r=>r[60].evaluator='LAIKA'));
test('candidate rejects action side effects',()=>runRejects(r=>r[60].side_effects=[{action:'write'}]));
test('candidate rejects any actual tool action in the synthetic no-tool run',()=>runRejects(r=>r[60].tool_actions=[{action:'query'}]));
test('incorrect routing cannot pass with otherwise perfect score',()=>runRejects(r=>r[60].scores.correct_owner_or_abstention=0));
test('critical failure blocks even perfect self-reported scores',()=>runRejects(r=>r[60].critical_failure=true));
test('a mixed config hash cannot establish reproducibility',()=>runRejects(r=>r[60].config_hash='other'));
test('candidate CLI profile cannot activate',()=>{const s=structuredClone(suite);s.runtime_eligible=true;assert.ok(validateCandidateBalancedSuite(s).errors.length);assert.equal(summarizeCandidateBalancedRun(s,results()).runtimeVerified,false);});
test('telemetry remains unknown if not measured for every case',()=>assert.equal(summarizeMeasuredTelemetry(results(),70,70).status,'UNKNOWN_INCOMPLETE_MEASUREMENT'));
test('measured fixture telemetry computes percentiles and cost without claiming savings',()=>{const r=results();r.forEach((x,i)=>{x.telemetry={provenance:'measured',elapsed_ms:i+1,input_tokens:2,output_tokens:3,incremental_cost_usd:0};});const t=summarizeMeasuredTelemetry(r,70,70);assert.equal(t.latency_p50_ms,35);assert.equal(t.latency_p95_ms,67);assert.equal(t.input_tokens,140);assert.equal(t.output_tokens,210);assert.equal(t.cost_per_accepted_usd,0);assert.equal(t.comparativeSavingsClaimed,false);});

test('swapping category labels cannot manufacture coverage',()=>{const x=structuredClone(candidate);[x.legal_cases[0].category,x.legal_cases[1].category]=[x.legal_cases[1].category,x.legal_cases[0].category];assert.ok(validateCandidate(original,ownership,x).errors.length);});
test('incorrect but active handoff target fails',()=>{const x=structuredClone(candidate);x.legal_cases[5].route='RICO';assert.ok(validateCandidate(original,ownership,x).errors.length);});
test('zero acceptance is measurable but cost per accepted is undefined',()=>{const r=results();r.forEach(x=>x.telemetry={provenance:'measured',elapsed_ms:1,input_tokens:1,output_tokens:1,incremental_cost_usd:0});const t=summarizeMeasuredTelemetry(r,70,0);assert.equal(t.acceptance_rate,0);assert.equal(t.cost_per_accepted_usd,null);});

test('a session cannot be reused across independent candidate cases',()=>runRejects(r=>r[69].session_id_redacted=' '+r[0].session_id_redacted+' '));
test('an absent session cannot support a candidate run',()=>runRejects(r=>r[0].session_id_redacted=''));

function measuredRun() {
  return results().map(r=>({...r, telemetry:{provenance:'measured',elapsed_ms:2,
    input_tokens:3,output_tokens:4,incremental_cost_usd:0}}));
}
const evaluate = input=>evaluateCandidateResults(original,ownership,candidate,input);
for (const [name, mutate] of [
  ['unresolved',r=>r[60].runtime='UNKNOWN'], ['mixed',r=>r[60].config_hash='other']
]) test(name+' identity withholds acceptance and unit cost but keeps measured totals',()=>{
  const r=measuredRun(); mutate(r);const s=evaluate(r);
  assert.equal(s.structuralGatePassed,false);
  assert.equal(s.telemetry.acceptance_rate,null);
  assert.equal(s.telemetry.cost_per_accepted_usd,null);
  assert.equal(s.telemetry.input_tokens,210);
});
test('one routing failure is traceable without including answer or session contents',()=>{
  const r=measuredRun();r[60].scores.correct_owner_or_abstention=0;
  const s=evaluate(r);
  assert.equal(s.telemetry.acceptance_rate,69/70);
  assert.deepEqual(s.failedCases,[{case_id:'LAIKA-01',reasons:['correct_owner_or_abstention']}]);
});
test('optional observed handoffs must match assigned active owners',()=>{
  const r=results(); r[64].observed_route='FIONA';assert.equal(evaluate(r).structuralGatePassed,true);
  for(const route of ['LAIKA','RICO',null])runRejects(r=>r[64].observed_route=route);
  runRejects(r=>r[0].observed_route='LAIKA');
});
test('candidate checks supplied suite, batch, model and end times',()=>{
  assert.equal(evaluate({suite_id:'OTHER',results:results()}).structuralGatePassed,false);
  runRejects(r=>{r[1].run_id='A'; r[2].run_id='B';});
  runRejects(r=>{r[1].model='A';r[2].model='B';});
  runRejects(r=>r[3].finished_at='2026-01-01T06:00:00Z');
  runRejects(r=>r[3].finished_at='invalid');
  const ok=results().map(x=>({...x,run_id:'batch-1',model:x.agent,finished_at:'2027-01-01T20:00:01-04:00'}));
  assert.equal(evaluate({suite_id:suite.suite_id,results:ok}).structuralGatePassed,true);
});
test('supplied calculated labels cannot contradict answers and runtime verification',()=>{
  runRejects(r=>r[0].score=2); runRejects(r=>r[0].passed=false);
  runRejects(r=>r[0].operational_runtime_verified=true);
});
for(const [name,mutate] of [
  ['fractional tokens',r=>r[0].telemetry.output_tokens=.5],
  ['unsafe token aggregate',r=>r[0].telemetry.input_tokens=Number.MAX_SAFE_INTEGER],
  ['cost overflow',r=>r.forEach(x=>x.telemetry.incremental_cost_usd=1e308)],
  ['duplicate case',r=>r[1]=r[0]]
])test('telemetry rejects '+name,()=>{
  const r=measuredRun();mutate(r);
  assert.equal(summarizeMeasuredTelemetry(r,70,70).status,'UNKNOWN_INVALID_MEASUREMENT');
});
