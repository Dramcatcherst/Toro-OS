// Build the optional disposable QA test without launching any PostgreSQL process.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const pins=JSON.parse(readFileSync(new URL('./revisiones.json',import.meta.url)));
const path=new URL('./candidato/tests/control-plane-postgres-concurrency.test.mjs',import.meta.url);
const source=readFileSync(path);
assert.equal(createHash('sha1').update('blob '+source.length+'\0').update(source).digest('hex'),pins.pg.sha);
for(const id of ['sql','bdg','exp','targeted','claim']){
  const v=readFileSync(new URL('./candidato/'+pins[id].path,import.meta.url));
  assert.equal(createHash('sha1').update('blob '+v.length+'\0').update(v).digest('hex'),pins[id].sha);
}
const testCase=[
 'test("TORO R3 synthetic admission and one PostgreSQL receipt",async()=>{',
 '  const previous=process.env.TORO_DEPLOYMENT_MODE;',
 '  try {',
 '    process.env.TORO_DEPLOYMENT_MODE="internal";',
 '    const {checkCanary}=await import("../../postgres-qa.mjs");',
 '    await checkCanary({org,db,plannedSeed,plannedClaim,row});',
 '  } finally {',
 '    if(previous===undefined)delete process.env.TORO_DEPLOYMENT_MODE;',
 '    else process.env.TORO_DEPLOYMENT_MODE=previous;',
 '  }',
 '});'
].join('\n');
const header='if (process.env.TORO_R3_DISPOSABLE_CLUSTER !== "YES") throw Error("QA requires a dedicated disposable cluster");\n';
writeFileSync(new URL('./control-plane-r3.qa.mjs',path),header+source.toString('utf8')+'\n'+testCase+'\n',{flag:'wx'});
console.log('Isolated PostgreSQL suite assembled only. No PostgreSQL session opened.');
