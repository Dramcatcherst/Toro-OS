import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {runV3, v3Intent, buttonCommand} from './next/v3-bridge.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
const build=sha(readFileSync('./next/v3-bridge.mjs'));
assert.ok(readFileSync('./next/index.js','utf8').includes("const v3Build='"+build+"'"));
const common=['menu.show','feedback.idea','feedback.bug','schedule.change_request','attendance.correction_request','schedule.view_own'];
const profiles=[
 ['GENERAL_MANAGER',1,[]],['ADMIN_MANAGER',1,[]],['RECEPTION_OPS_LEAD',1,[]],
 ['RECEPTION',2,['incident.create']],['MAINTENANCE',2,['inventory.shortage_report']],
 ['HOUSEKEEPING',5,['inventory.shortage_report','task.request_help']]
];
let checks=0;
for(const [position,count,extra] of profiles)for(let i=0;i<count;i++){
 const allowed=[...common,...extra];
 for(const n of [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21]){
  const owner=position==='GENERAL_MANAGER';
  const text=String(n),messageId='wamid.demo'+(++checks);
  const intent=v3Intent(text,owner);
  const job={messageId,text,to:'12025550123',timestamp:Date.now(),owner,hash:sha(messageId)};
  let sent=0;
  const result=await runV3(job,{build,pepper:'a'.repeat(64),now:()=>job.timestamp,quota:()=>true,rpc:async input=>{
   assert.equal(input.p_note,undefined);
   if(n===1)return {state:'schedule',shifts:[{day:'2026-12-31',start:'08:00',end:'15:00'}]};
   if([7,8,10].includes(n))return {state:'read',room:{id:input.p_room_id,name_es:'Villa',room_count:2,max_capacity:4,kind:'villa'}};
   assert.equal(input.p_kind,'menu.show');return {state:'menu',allowed};
  },send:async(body,buttons)=>{
   sent++;assert.ok(body.length<=1024&&body.length>0);
   assert.ok(!body.includes('undefined')&&!body.includes('NaN'));
   if(!owner)assert.doesNotMatch(body,/Mau,/);
   if(n===5&&position==='HOUSEKEEPING')assert.match(body,/cada salida/);
   if(n===5&&position==='RECEPTION')assert.match(body,/Kross/);
   if(n===5&&position==='MAINTENANCE')assert.match(body,/reparación/);
   assert.ok(buttons.length>=1&&buttons.length<=3);
   assert.equal(new Set(buttons.map(b=>b.title)).size,buttons.length);
   for(const b of buttons){
    const number=Number(b.title.split(' ')[0]);
    assert.ok(b.title.length<=20&&b.id.length<=256,b.title);
    const command=buttonCommand({type:'interactive',interactive:{type:'button_reply',button_reply:b}});
    const tap=v3Intent(command,owner), typed=v3Intent(String(number),owner);
    assert.ok(tap&&typed);
    for(const field of ['kind','page','roomId'])assert.equal(tap[field],typed[field]);
    assert.equal(tap.note,undefined);
    if([15,16,17].includes(number))assert.ok(extra.includes(({15:'inventory.shortage_report',16:'task.request_help',17:'incident.create'})[number]));
   }
  }});
  assert.equal(sent,1);assert.ok(result.handled&&intent);
 }
}
console.log('OK',checks,'rutas. Perfiles simulados, sin tráfico externo.');
