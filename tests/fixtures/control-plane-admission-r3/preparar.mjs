// QA only. No network, package installs, edits to the checkout or remote Git operations.
import {execFileSync,spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import {join,dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=dirname(fileURLToPath(import.meta.url));
const target=join(root,'candidato');
const source=process.argv[2];
assert.ok(source,'Provide local git checkout or --snapshots for verified source bundle');
const pins=JSON.parse(readFileSync(join(root,'revisiones.json'),'utf8'));
const originals={};
const output=(file,data)=>{mkdirSync(dirname(file),{recursive:true});writeFileSync(file,data,{flag:'wx'})};
for (const [key,{path,ref,sha}] of Object.entries(pins)){
  assert.match(path,/^(?:src\/|docs\/|tests\/|supabase\/|package\.json)[A-Za-z0-9._/-]*$/);
  assert.ok(!path.includes('..'));assert.match(ref,/^[a-f0-9]{40}$/);
  const bytes=source==='--snapshots'?readFileSync(join(root,'source',key+'.txt')):execFileSync('git',['-C',resolve(source),'show',ref+':'+path],{env:{...process.env,GIT_NO_LAZY_FETCH:'1'}});
  assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),sha,key);
  originals[key]=bytes.toString('utf8');
}
console.log('Git blobs verified:',Object.keys(originals).length);
mkdirSync(target);
for(const key of ['runtime','wmain','runtime581','test391','wtm','test581','pkg121','pkgmain','pkg391']){
  output(join(target,'inputs',key),originals[key]);
}
const merge=(keys,expected)=>{
  const res=spawnSync('git',['merge-file','-p',...keys.map(k=>join(target,'inputs',k))],{encoding:'utf8'});
  assert.equal(res.status,expected,res.stderr);return res.stdout;
};
const runtime=merge(['runtime','wmain','runtime581'],0);
assert.ok(runtime.includes('function readToroExecutionReceiptById(')&&runtime.includes('function observeNextToroPlannedRead('));
const tests=merge(['test391','wtm','test581'],1);
merge(['pkg121','pkgmain','pkg391'],1);
// Preserve both independently appended suites, including the shared ending.
const anchor='describe("bounded worker receipt readback';
const anchor2='describe("U2 native read-only observation';
const suffix=(v,a)=>{assert.ok(v.includes(a));return v.slice(v.indexOf(a))};
const test=tests.slice(0,tests.indexOf('<<<<<<<'))+suffix(originals.test391,anchor)+'\n'+suffix(originals.test581,anchor2);
for(const name of ['normalizeToroExecutionReceiptReadback','readToroExecutionReceiptById','observeNextToroPlannedRead']){
  assert.ok(test.split('from "./worker-runtime"')[0].includes(name));
}
const count=t=>t.match(/^\s*(?:describe|it)(?:\.each)?\(/gm)?.length??0;
assert.equal(count(test),count(originals.test391)+count(originals.test581)-count(originals.wtm));
const pkg=JSON.parse(originals.pkgmain);
const testArgs=raw=>JSON.parse(raw).scripts.test.split(' ');
const extra=['pkg121','pkg391'].flatMap(k=>testArgs(originals[k]).filter(a=>!testArgs(originals.pkgmain).includes(a)));
assert.deepEqual(extra.sort(),[pins.worker.path.replace('.ts','.test.ts'),pins.gpft.path,pins.gtest.path].sort());
const mergedArgs=testArgs(originals.pkgmain);
for(const branch of [originals.pkg121,originals.pkg391]){
  const args=testArgs(branch);
  assert.deepEqual(args.filter(x=>!extra.includes(x)),testArgs(originals.pkgmain));
  for(const [i,arg] of args.entries())if(extra.includes(arg)){
    const successor=args.slice(i+1).find(t=>!extra.includes(t));
    const pos=mergedArgs.indexOf(successor);
    assert.ok(pos>0 && pos===mergedArgs.lastIndexOf(successor));
    mergedArgs.splice(pos,0,arg);
  }
}
pkg.scripts.test=mergedArgs.join(' ');
const vitest=p=>p.split(' && ').find(step=>step.startsWith('vitest run ')).split(' ');
for(const x of extra) assert.ok(vitest(pkg.scripts.test).includes(x));
const otherSteps=p=>p.split(' && ').filter(s=>!s.startsWith('vitest run '));
assert.deepEqual(otherSteps(pkg.scripts.test),otherSteps(JSON.parse(originals.pkgmain).scripts.test));
console.log('Three test paths are registered in Vitest. Other commands are unchanged.');
for(const x of extra) assert.equal(pkg.scripts.test.split(' ').filter(v=>v===x).length,1);
const pkgOut=originals.pkgmain.replace(JSON.stringify(JSON.parse(originals.pkgmain).scripts.test),JSON.stringify(pkg.scripts.test));
assert.deepEqual(JSON.parse(pkgOut),pkg);
const sources=['worker','wtest','gate','gtest','cm','polm','pdm','tool581','tout','gpf','gpft','claim','sql','targeted','bdg','exp','docs581','pg'];
for(const [key,data] of [...sources.map(k=>[k,originals[k]]),['runtime',runtime],['test391',test],['pkgmain',pkgOut]]){
  assert.ok(!/^(<<<<<<< |>>>>>>> |=======$)/m.test(data));
  const file=pins[key].path;
  if(file.endsWith('.ts')) stripTypeScriptTypes(data,{mode:'transform'});
  output(join(target,file),data);
}
console.log('Reconciled shared files: package.json, worker-runtime.test.ts. Automatic merge: worker-runtime.ts.');
console.log('Preserved 3 additional test paths and both appended suites. TypeScript syntax parsed, no type checking.');
console.log('No changes to Git, application settings or database.');
