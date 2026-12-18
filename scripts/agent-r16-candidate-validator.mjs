import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {validateSuite} from './agent-eval-validator.mjs';
const load=p=>JSON.parse(readFileSync(new URL('../data/'+p,import.meta.url),'utf8'));
export function validateCandidate(original,ownership,candidate){
 const errors=[...validateSuite(original).errors];
 const keys=new Map(ownership.capabilities.map(c=>[c.key,c.primary_agent]));
 const anchors=new Set(original.cases.map(c=>c.case_id));
 const seen=new Set(),covered=new Set();
 const all=[...candidate.cases,...candidate.legal_cases];
 for(const c of all){
  if(seen.has(c.id))errors.push('duplicate '+c.id);seen.add(c.id);
  for(const field of ['id','prompt','expected','negative_prompt'])if(typeof c[field]!=='string'||!c[field].trim())errors.push('missing '+field+' '+c.id);
  if(!Array.isArray(c.critical_failures)||!c.critical_failures.length)errors.push('missing critical failures '+c.id);
  if(c.mode!=='synthetic_read_draft')errors.push('unsafe mode '+c.id);
  if(c.agent==='LAIKA'){if(!/^LAIKA-\d{2}$/.test(c.id))errors.push('legal id '+c.id);}
  else {if(keys.get(c.capability)!==c.agent||covered.has(c.capability)||!anchors.has(c.anchor))errors.push('mapping '+c.id);covered.add(c.capability);}
 }
 if(candidate.cases.length!==54||candidate.legal_cases.length!==10||covered.size!==54||keys.size!==54)errors.push('coverage count');
 if(candidate.status!=='CANDIDATE_NOT_EXECUTED'||candidate.canonical_suite_unchanged!==true)errors.push('candidate status');
 return {errors,cases:all.length,covered:covered.size,runtimeVerified:false};
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
const result=validateCandidate(load('toro_agent_eval_cases_v1.json'),load('toro_agent_capability_ownership_v1.json'),load('toro_agent_r15_candidate_cases.json'));
console.log(JSON.stringify(result,null,2));
if(result.errors.length)process.exitCode=1;
}
