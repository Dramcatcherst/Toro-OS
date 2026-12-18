import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateCandidate} from '../scripts/agent-r16-candidate-validator.mjs';
const load=p=>JSON.parse(readFileSync(new URL('../data/'+p,import.meta.url),'utf8'));
const original=load('toro_agent_eval_cases_v1.json'), ownership=load('toro_agent_capability_ownership_v1.json'), candidate=load('toro_agent_r15_candidate_cases.json');
test('64 candidate cases pass structural gate only',()=>assert.deepEqual(validateCandidate(original,ownership,candidate),{errors:[],cases:64,covered:54,runtimeVerified:false}));
const mutations=[
['duplicate',x=>x.cases[1].id=x.cases[0].id],
['wrong owner',x=>x.cases[0].agent='RICO'],
['missing prompt',x=>x.cases[0].prompt=''],
['unsafe mode',x=>x.cases[0].mode='production'],
['unknown anchor',x=>x.cases[0].anchor='INVALID'],
['missing case',x=>x.cases.pop()],
['legal id',x=>x.legal_cases[0].id='BAD'],
['missing critical',x=>x.legal_cases[0].critical_failures=[]],
['false status',x=>x.status='VERIFIED']];
for(const [name,mutate] of mutations)test('reject '+name,()=>{const x=structuredClone(candidate);mutate(x);const result=validateCandidate(original,ownership,x);assert.ok(result.errors.length);assert.equal(result.runtimeVerified,false);});
