import assert from 'node:assert/strict';
import {createHmac,createHash,randomBytes} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
const source=readFileSync('./next/index.js','utf8'), orig=readFileSync('./v177/index.js','utf8');
const take=(s,from,to)=>s.slice(s.indexOf(from),to?s.indexOf(to,s.indexOf(from)):undefined);
for(const [a,b] of [['async function read9777Receipts','function freshServiceReply9777'],['export async function authenticatedOwnerDispatch'],['// The institutional reception line','// Reserved pilot command'],['async function submitMetaText9777','async function read9777Receipts']]){
 assert.ok(take(orig,a,b).length>50);assert.equal(take(orig,a,b),take(source,a,b));
}
for(const f of ['phone-link.mjs','audio-duration.mjs'])assert.deepEqual(readFileSync('./v177/'+f),readFileSync('./next/'+f));
const env={TORO_9777_APP_SECRET:randomBytes(32).toString('hex'),TORO_9777_ACCESS_TOKEN:'fake',TORO_9777_V3_SUBJECT_PEPPER:randomBytes(32).toString('hex'),SUPABASE_URL:'https://abtyrbqlqbsastmridzp.supabase.co',SUPABASE_SERVICE_ROLE_KEY:'fake'};
globalThis.Deno={env:{get:n=>env[n]},serve:()=>{}};
const {handle}=await import('./next/index.js');
const {v3Intent}=await import('./next/v3-bridge.mjs');
const sha=s=>createHash('sha256').update(s).digest('hex');
let calls,answers,events,quota,error,replyFailed,tokenHash;
const to='15550123456';
async function run(text,options={}){
 calls=[];answers=[];events=[];quota=0;error=options.error;replyFailed=options.replyFailed;
 const m={from:options.from||to,id:'wamid.'+randomBytes(12).toString('hex'),timestamp:String(Math.floor(Date.now()/1000)),type:'text',text:{body:text},context:{forwarded:!!options.forwarded}};
 const body=JSON.stringify({object:'whatsapp_business_account',entry:[{id:'975346248229193',changes:[{field:'messages',value:{metadata:{phone_number_id:options.id||'1195764316943417'},messaging_product:'whatsapp',messages:[m]}}]}]});
 const sig=createHmac('sha256',env.TORO_9777_APP_SECRET).update(body).digest('hex');
 const req=new Request('https://mock.invalid',{method:'POST',body,headers:{'x-hub-signature-256':'sha256='+(options.invalid?'0'.repeat(64):sig)}});
 const response=await handle(req);
 assert.equal(response.status,options.invalid?401:replyFailed?503:200);
}
const json=x=>Response.json(x);
const realFetch=fetch;
globalThis.fetch=async(url,opt)=>{
 const u=new URL(url);
 if(u.pathname.endsWith('/toro_9777_receipts')){
  if(opt.method==='POST'){events.push(...JSON.parse(opt.body));return json([])}
  quota++;
  if(error==='once'&&quota===1)return new Response(null,{status:503});
  if(error==='network'&&quota===1)throw TypeError('transient');
  if(error==='permanent')return new Response(null,{status:502});
  if(error==='denied')return new Response(null,{status:403});
  if(error==='billed'&&u.searchParams.get('event_detail')==='eq.BILLABLE')return json([{event_hash:'0'.repeat(64)}]);
  return json([]);
 }
 if(u.pathname.endsWith('/toro_9777_v3_operation')){
  const v=JSON.parse(opt.body);calls.push(v);
  assert.equal(v.p_phone_hash,sha('toro-9777-v3-phone:'+to));
  assert.equal(v.p_message_hash,events[0].event_hash);
  if(v.p_kind==='menu.show')return json(error==='unbound'?{state:'denied'}:{state:'menu',allowed:['feedback.idea','feedback.bug','schedule.view_own','inventory.shortage_report']});
  if(v.p_kind==='issue'){tokenHash=v.p_token_hash;return json({state:'issued'})}
  if(v.p_kind==='enroll'){assert.equal(v.p_token_hash,tokenHash);return json({state:'enrolled'})}
  if(v.p_kind==='room_read')return json({state:'read',room:{id:v.p_room_id,name_es:'Habitación 1',has_terrace:true,max_capacity:2,room_number:1}});
  if(v.p_kind==='schedule.view_own')return json({state:'schedule',shifts:[]});
  return json(error==='duplicate'?{state:'duplicate'}:error==='forbidden'?{state:'forbidden'}:{state:'recorded',ref:'1234abcd'});
 }
 if(u.hostname==='graph.facebook.com'){
  const post=JSON.parse(opt.body);assert.equal(post.to,to);answers.push(post.text.body);
  if(replyFailed)throw TypeError('network');
  return json({messaging_product:'whatsapp',contacts:[{wa_id:to}],messages:[{id:'wamid.123456'}]});
 }
 throw Error('Unexpected call '+u.pathname);
};
await run('TORO',{error:'unbound'});assert.deepEqual(calls.map(x=>x.p_kind),['menu.show','issue']);
const line=answers[0].split('\n').at(-1);
assert.match(line,/^TORO activar [a-f0-9]{64}$/);assert.ok(!JSON.stringify(events).includes(line));
await run(line);assert.match(answers[0],/verificado/);
await run('TORO menú');assert.match(answers[0],/faltante/);assert.doesNotMatch(answers[0],/incidencia/);
await run('TORO ficha habitación 1');assert.match(answers[0],/terraza/);
await run('TORO mi horario');assert.match(answers[0],/publicados/);
for(const label of ['error','idea','incidencia','cambio de turno','corregir asistencia','faltante','ayuda con tarea']){
 await run('TORO '+label+': Prueba reversible');
 assert.equal(events[0].event_detail,'V3_WORK');assert.equal(calls[0].p_note,'Prueba reversible');assert.equal(calls.length,1);
 assert.equal(events[1].event_status,'ACCEPTED');assert.match(answers[0],/1234abcd/);
}
for(const error of ['once','network']){
 await run('TORO idea Reintento',{error});assert.equal(quota,7);assert.equal(answers.length,1);assert.equal(calls.length,1);
}
for(const error of ['permanent','denied','billed']){
 await run('TORO idea Bloqueado',{error});assert.equal(answers.length,0);assert.equal(calls.length,0);
}
await run('TORO incidencia Caso',{error:'forbidden'});assert.match(answers[0],/permiso/);
await run('TORO idea Duplicado',{error:'duplicate'});assert.equal(answers.length,0);
await run('TORO idea Fallo',{replyFailed:true});assert.equal(answers.length,1);assert.equal(calls.length,1);
for(const options of [{forwarded:true},{invalid:true},{id:'other'}]){
 await run('TORO idea Ignorar',options);assert.equal(calls.length,0);assert.equal(answers.length,0);
}
assert.equal(v3Intent('TORO idea').kind,'menu.show');
assert.equal(v3Intent('TORO cambio de turno '+ 'a'.repeat(601)).kind,'menu.show');
assert.equal(v3Intent('TORO idea contraseña abc').kind,'menu.show');
assert.equal(v3Intent('hola'),null);
// Isolated HTTP transport verification for the actual guard code, never the Meta endpoint.
const guards=take(source,'const receiptHash=', 'const rpc=async');
const check=Function('env','fetch',guards+';return (owner)=>publicQuotaGuard("mock",owner)');
let count=0,mode;
const server=createServer((req,res)=>{
 if(!req.url.startsWith('/'+mode+'/')){res.end('{}');return}
 count++;
 if(mode==='timeout'){setTimeout(()=>res.end('[]'),3800);return}
 if(mode==='fault'&&count===1){res.writeHead(504);res.end();return}
 if(mode==='invalid'){res.end('{}');return}
 res.end('[]')
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
try{
 const verify=check(()=> 'http://127.0.0.1:'+server.address().port+'/'+mode,realFetch);
 for(const owner of [true,false]){
  mode='fault';count=0;assert.equal(await verify(owner),true);assert.equal(count,owner?2:4);
  mode='invalid';count=0;assert.equal(await verify(owner),false);
 }
 mode='timeout';count=0;const start=Date.now();assert.equal(await verify(true),false);assert.ok(Date.now()-start<3750);assert.equal(count,1);
}finally{server.closeAllConnections();server.close()}
console.log('PASS: signed inbound, enrollment, role filtering, 7 reports, negative cases, duplicate, HTTP recovery and unchanged dispatch');
