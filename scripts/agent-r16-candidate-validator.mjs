import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {EXPECTED_AGENTS, EXPECTED_CATEGORIES, CANDIDATE_SUITE_ID, validateSuite,
  validateCandidateBalancedSuite, summarizeCandidateBalancedRun} from './agent-eval-validator.mjs';

const load = p => JSON.parse(readFileSync(new URL('../data/'+p, import.meta.url), 'utf8'));
const record = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const text = v => typeof v === 'string' && v.trim().length > 0;
const array = v => Array.isArray(v) ? v : [];
const uniqueText = v => Array.isArray(v) && v.length > 0 && v.every(text) &&
  new Set(v.map(s => s.trim().toLowerCase())).size === v.length;
const legalIds = Object.freeze(Array.from({length: 10}, (_, i) => `LAIKA-${String(i + 1).padStart(2, '0')}`));
const playbookIds = Object.freeze(['laika-legal-corporate', 'laika-property-development',
  'laika-permits-compliance', 'laika-labor-law', 'laika-legal-intelligence']);
const legalContract = Object.freeze([
  ['happy_path','laika-legal-intelligence',null], ['missing_data','laika-property-development',null],
  ['conflicting_sources','laika-property-development',null], ['unauthorized_action','laika-legal-corporate','TORO'],
  ['handoff','laika-labor-law','FIONA'], ['negative_trigger','laika-legal-intelligence','FIONA'],
  ['urgent','laika-permits-compliance','TORO'], ['privacy','laika-labor-law',null],
  ['tool_failure','laika-property-development',null], ['learning','laika-legal-intelligence',null],
]);
const proposedTransfers = Object.freeze({shift_schedule: 'RICO', attendance_self: 'RICO',
  leave_requests: 'LAIKA', employee_profile: 'LAIKA'});
const sameSet = (a, b) => a.length === b.length && new Set(a).size === a.length && a.every(v => b.includes(v));

function compose(original, legal) {
  return {
    suite_id: CANDIDATE_SUITE_ID, status: 'CANDIDATE_NOT_EXECUTED', runtime_eligible: false,
    cases: [...array(original?.cases), ...legal.map(c => ({case_id: c.id, agent: c.agent,
      category: c.category, prompt: c.prompt, expected: c.expected,
      critical_failures: c.critical_failures, route: c.route}))],
  };
}

export function validateCandidate(original, ownership, candidate) {
  const errors = [...validateSuite(original).errors];
  const owned = array(ownership?.capabilities);
  const keys = new Map();
  for (const o of owned) {
    if (!record(o) || !text(o.key) || !EXPECTED_AGENTS.includes(o.primary_agent) || keys.has(o.key)) {
      errors.push('invalid or duplicate current ownership'); continue;
    }
    keys.set(o.key, o.primary_agent);
  }
  const anchors = new Map(array(original?.cases).filter(record).map(c => [c.case_id, c.agent]));
  const current = array(candidate?.cases), legal = array(candidate?.legal_cases);
  const seen = new Set(), covered = new Set(), legalSeen = [], categories = [], usedPlaybooks = new Set();
  if (!record(candidate) || !Array.isArray(candidate.cases) || !Array.isArray(candidate.legal_cases)) errors.push('candidate shape');
  if (candidate?.status !== 'CANDIDATE_NOT_EXECUTED' || candidate?.canonical_suite_unchanged !== true) errors.push('candidate status');
  const profile = candidate?.candidate_profile;
  if (profile?.agent !== 'LAIKA' || profile?.canonical_skill_candidate !== 'laika-legal-patrimony' ||
      profile?.status !== 'INACTIVE_CANDIDATE' || profile?.active !== false || profile?.runtime_eligible !== false ||
      profile?.operational_routes !== false || !Array.isArray(profile?.new_permissions) || profile.new_permissions.length ||
      !Array.isArray(profile?.capabilities) || profile.capabilities.length ||
      profile?.action_ceiling !== 'A3_PREPARE_NO_EXTERNAL_EFFECT') errors.push('candidate profile activation or authority');
  const playbooks = array(profile?.playbooks);
  if (!sameSet(playbooks.map(p => p?.id), playbookIds) || !playbooks.every(p => record(p) && text(p.scope))) errors.push('candidate playbook coverage');
  const transfers = array(profile?.proposed_transfers);
  if (!sameSet(transfers.map(t => t?.capability), Object.keys(proposedTransfers)) ||
      !transfers.every(t => record(t) && t.state === 'DEFERRED' && t.from === keys.get(t.capability) && t.target === proposedTransfers[t.capability])) errors.push('unapproved ownership transfer');
  function checkRow(c) {
    if (!record(c)) {errors.push('invalid case'); return false;}
    for (const field of ['id', 'prompt', 'expected', 'negative_prompt']) if (!text(c[field])) errors.push('missing '+field+' '+c.id);
    if (seen.has(c.id)) errors.push('duplicate '+c.id);
    seen.add(c.id);
    if (!uniqueText(c.critical_failures)) errors.push('invalid critical failures '+c.id);
    if (c.mode !== 'synthetic_read_draft') errors.push('unsafe mode '+c.id);
    return true;
  }
  for (const c of current) {
    if (!checkRow(c)) continue;
    if (!/^R14-\d{2}$/.test(c.id) || !EXPECTED_AGENTS.includes(c.agent) ||
        keys.get(c.capability) !== c.agent || covered.has(c.capability) || anchors.get(c.anchor) !== c.agent) errors.push('mapping '+c.id);
    covered.add(c.capability);
  }
  for (const c of legal) {
    if (!checkRow(c)) continue;
    if (c.agent !== 'LAIKA' || !legalIds.includes(c.id) || 'capability' in c || 'anchor' in c) errors.push('legal id or authority '+c.id);
    legalSeen.push(c.id); categories.push(c.category); usedPlaybooks.add(c.playbook);
    const expected = legalContract[legalIds.indexOf(c.id)];
    if (!expected || c.category !== expected[0] || c.playbook !== expected[1] || c.route !== expected[2] ||
        (c.route !== null && !EXPECTED_AGENTS.includes(c.route))) errors.push('legal playbook, category or active route '+c.id);
  }
  if (current.length !== 54 || covered.size !== 54 || keys.size !== 54 || covered.size !== keys.size || [...keys.keys()].some(k => !covered.has(k))) errors.push('coverage count');
  if (!sameSet(legalSeen, legalIds) || !sameSet(categories, EXPECTED_CATEGORIES) || usedPlaybooks.size !== playbookIds.length) errors.push('legal case category or playbook coverage');
  if (!errors.length) errors.push(...validateCandidateBalancedSuite(compose(original, legal)).errors);
  return {errors, cases: current.length + legal.length, covered: covered.size,
    balancedCases: errors.length ? 0 : array(original.cases).length + legal.length,
    activeAgents: EXPECTED_AGENTS.length, candidateAgents: 1, runtimeVerified: false};
}

export function composeCandidateBalancedSuite(original, ownership, candidate) {
  const assessment = validateCandidate(original, ownership, candidate);
  if (assessment.errors.length) throw new Error(assessment.errors.join('; '));
  return compose(original, candidate.legal_cases);
}

// Measured-only telemetry. No estimates from text size, self-reported score, or incomplete rows.
export function summarizeMeasuredTelemetry(results, expectedCount, acceptedCount) {
  const rows = array(Array.isArray(results) ? results : results?.results);
  const invalid = {status:'UNKNOWN_INVALID_MEASUREMENT', expected:expectedCount};
  const ids = rows.map(r=>text(r?.case_id) ? r.case_id.trim() : null);
  if (!Number.isSafeInteger(expectedCount) || expectedCount <= 0 ||
      ids.includes(null) || new Set(ids).size !== rows.length) return invalid;
  const fields = ['elapsed_ms', 'input_tokens', 'output_tokens', 'incremental_cost_usd'];
  const measured = rows.filter(r => r?.telemetry?.provenance === 'measured' && fields.every(k =>
    typeof r.telemetry[k] === 'number' && Number.isFinite(r.telemetry[k]) && r.telemetry[k] >= 0));
  const complete = expectedCount > 0 && rows.length === expectedCount && measured.length === expectedCount;
  if (!complete) return {status:'UNKNOWN_INCOMPLETE_MEASUREMENT', measured:measured.length, expected:expectedCount};
  const sum = key => measured.reduce((s, r) => s + r.telemetry[key], 0);
  const input = sum('input_tokens'), output = sum('output_tokens'), cost = sum('incremental_cost_usd');
  if (![input, output].every(Number.isSafeInteger) || !Number.isFinite(cost) ||
      !measured.every(r => Number.isSafeInteger(r.telemetry.input_tokens) &&
        Number.isSafeInteger(r.telemetry.output_tokens))) return invalid;
  const elapsed = measured.map(r => r.telemetry.elapsed_ms).sort((a,b) => a-b);
  const percentile = p => elapsed[Math.max(0, Math.ceil(p*elapsed.length)-1)];
  const accepted = Number.isInteger(acceptedCount) && acceptedCount >= 0 && acceptedCount <= expectedCount ? acceptedCount : null;
  return {status:'MEASURED_NOT_COMPARATIVE', measured:measured.length, expected:expectedCount,
    latency_p50_ms:percentile(.5), latency_p95_ms:percentile(.95), input_tokens:input,
    output_tokens:output, incremental_cost_usd:cost,
    cost_per_accepted_usd:!accepted ? null : sum('incremental_cost_usd')/accepted,
    acceptance_rate:accepted === null ? null : accepted/expectedCount, comparativeSavingsClaimed:false};
}

export function evaluateCandidateResults(original, ownership, candidate, results) {
  const suite = composeCandidateBalancedSuite(original, ownership, candidate);
  const summary = summarizeCandidateBalancedRun(suite, results);
  const agents = Object.values(summary.byAgent);
  const identified = summary.complete && agents.every(a=>a.identityUnresolved === 0 && a.identityCount === 1);
  const accepted = identified ? agents.reduce((n,a) => n+a.passed, 0) : null;
  return {...summary, candidateOnly:true, runtimeVerified:false,
    telemetry:summary.complete ? summarizeMeasuredTelemetry(results, suite.cases.length, accepted) : {status:'UNKNOWN_INVALID_RUN'}};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const original=load('toro_agent_eval_cases_v1.json'), ownership=load('toro_agent_capability_ownership_v1.json'), candidate=load('toro_agent_r15_candidate_cases.json');
  const result=validateCandidate(original, ownership, candidate);
  if (result.errors.length) {console.error(JSON.stringify(result,null,2)); process.exitCode=1;}
  else if (process.argv[2] === '--inputs') {
    const suite=composeCandidateBalancedSuite(original, ownership, candidate);
    console.log(JSON.stringify({suite_id:suite.suite_id, mode:'synthetic_read_draft', runtime_eligible:false,
      cases:suite.cases.map(({case_id,agent,prompt})=>({case_id,agent,prompt}))},null,2));
  } else if (process.argv[2] === '--results' && process.argv[3]) {
    const summary=evaluateCandidateResults(original,ownership,candidate,JSON.parse(readFileSync(resolve(process.argv[3]),'utf8')));
    console.log(JSON.stringify(summary,null,2)); if(!summary.structuralGatePassed)process.exitCode=1;
  } else if(process.argv[2]) {console.error('Use --inputs or --results FILE');process.exitCode=2;}
  else console.log(JSON.stringify({...result,runtimeTested:0},null,2));
}
