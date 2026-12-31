import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {runV3,v3Intent,buttonCommand} from './next/v3-bridge.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
const source=readFileSync('./next/index.js','utf8');
assert.equal(source.replace(/const v3Build='[a-f0-9]+';/,''),readFileSync('./v184/index.js','utf8').replace(/const v3Build='[a-f0-9]+';/,''));
const build=sha(readFileSync('./next/v3-bridge.mjs'));
assert.ok(source.includes("const v3Build='"+build+"'"));
let n=0;
async function read(text,owner,room){
 const messageId='wamid.mock'+(++n),hash=sha(messageId),timestamp=Date.now();
 const intent=v3Intent(text,owner);
 let answer,reads=0;
 await runV3({owner,hash,text,messageId,timestamp,to:'12025550123'},{
  now:()=>timestamp,pepper:'b'.repeat(64),build,quota:()=>true,rpc:async args=>{
   reads++;
   if(args.p_kind==='schedule.view_own')return {state:'schedule',shifts:[]};
   assert.equal(args.p_kind,'room_read');
   assert.equal(args.p_room_id,room.id);
   return {state:'read',room};
  },
  send:async(body,buttons)=>{
   assert.ok(!answer);
   assert.ok(body.length<=1024);
   assert.ok(buttons.length<=3&&buttons.length>0);
   for(const b of buttons){
    assert.ok(b.title.length<=20);
    const number=b.title.split(' ')[0];
    const clicked=buttonCommand({type:'interactive',interactive:{type:'button_reply',button_reply:b}});
    assert.equal(clicked,'TORO '+number);
    const a=v3Intent(clicked,owner),c=v3Intent(number,owner);
    assert.equal(a.kind,c.kind);assert.equal(a.roomId,c.roomId);assert.equal(a.page,c.page);
    assert.equal(a.note,undefined);
   }
   answer={body,buttons};
  }
 });
 assert.ok(answer&&intent);assert.equal(reads,1);
 return answer;
}
for(const k of [0,1,2,3,4,5,6,7,8,9,10,11,21,22,23,24,25,26,27,28]){
 const id=v3Intent('#'+k).roomId;
 const unit={room_number:k,max_capacity:2,bed_types:['1 Queen'],gate:'BLOCKED',verified_status:'verified',amenities:'Private detail',photos:3,assets:1,events:0};
 const room={id,name_es:'Test',room_number:k,max_capacity:2,has_terrace:false,camas:['1 Queen'],comodidades:['Shared detail'],detalle:{unidades:[unit]}};
 for(const owner of [false,true]){
  const card=await read('#'+k,owner,room);
  assert.match(card.body,/1 Queen/);assert.doesNotMatch(card.body,/detail/);
  assert.equal(card.buttons[0].id,'toro3:'+(100+k));
  const detail=await read(String(100+k),owner,room);
  assert.match(detail.body,owner?/Private detail/:/Shared detail/);
  if(owner)assert.match(card.body,/No liberar/);
  else assert.doesNotMatch(detail.body,/Private detail|No liberar/);
  assert.equal(v3Intent('Detalles #'+k,owner).roomId,id);
 }
}
for(const [key,num] of [['TO',7],['MK',8],['DC',10]]){
 const extra=key==='DC';
 const units=Array.from({length:8},(_,i)=>({room_number:i,optional:i===0&&extra,villa_code:key,
  gate:i===1?'REVIEW_REQUIRED':'HUMAN_QA_REQUIRED',verified_status:'verified',por_confirmar:['has_terrace'],max_capacity:3,
  bed_types:['1 Queen','1 Single'],photos:4,assets:2,events:0}));
 const room={id:v3Intent(String(num)).roomId,kind:'villa',name_es:'Villa',room_count:extra?7:8,max_capacity:20,detalle:{unidades:units,extras:'Private detail'}};
 const card=await read(String(num),true,room);
 assert.match(card.body,/#1 requiere revisión/);assert.match(card.body,/por confirmar/);
 if(extra)assert.match(card.body,/#0 opcional/);
 for(const b of card.buttons.slice(0,2)){
  const cmd=b.title.split(' ')[0];
  const page=await read(cmd,true,room);
  assert.match(page.body,/#1 requiere revisión/);
  assert.match(page.body,b.title.includes('camas')?/1 individual/:/Private detail/);
  const publicPage=await read(cmd,false,room);
  assert.doesNotMatch(publicPage.body,/Private detail|requiere revisión/);
 }
}
assert.match((await read('1',false)).body,/Gerencia o Recepción/);
for(const text of ['#9','109','TORO villa Toro','30']){
 for(const firstReceipt of [true,false]){
  const messageId='wamid.deny'+(++n),hash=sha(messageId),timestamp=Date.now();
  let replies=0;
  await runV3({hash,text,messageId,timestamp,to:'12025550123',firstReceipt},{
   now:()=>timestamp,pepper:'c'.repeat(64),build,quota:()=>true,rpc:async()=>({state:'denied'}),
   send:async(body,buttons)=>{replies++;assert.match(body,/acceso/);assert.equal(buttons,undefined)}
  });
  assert.equal(replies,Number(firstReceipt));
 }
}
console.log('Validated',n,'scoped replies with fresh reads.');
