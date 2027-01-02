import test from 'node:test';
import assert from 'node:assert/strict';
import {planReads,compareBands} from '../scripts/revenue/channel-alignment.mjs';
import {monitor} from '../scripts/revenue/review-pricing.mjs';
import {prepareRatePilot} from '../scripts/revenue/prepare-rate-pilot.mjs';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const policy={minLeadBps:300,maxLeadBps:500,maxSpreadBps:300};
const at='2032-01-10T12:00:00Z';
const scope={property:'test',revision:'x'};
const offers=(a,b,c=11000)=>[
  {slot:'first',audience:'public',total:a},
  {slot:'second',audience:'public',total:b},
  {slot:'third',audience:'member',total:c}
];
function sample(){
  const products=[],quotes=[];
  for(const unit of ['A','B']) for(const meal of ['room','breakfast']) {
    const terms={unit,meal,arrive:'2032-01-11',depart:'2032-01-12',currency:'EUR',party:'single',terms:'flex'};
    const sources=[];
    for(const {slot,audience,total} of [{slot:'web',audience:'public',total:9600},...offers(10000,10200)]) {
      const ref={slot,account:slot,channel:slot==='third'?'partner':slot,audience};
      sources.push({...ref,active:true,mapped:true,pending:false,batchBy:slot==='second'?'unit':'account'});
      quotes.push({...terms,...scope,...ref,total,at,selectionPassed:true,comparable:true,stackingChecked:true,
        mandatoryIncluded:true,available:true,final:true,evidenceRef:'fixture'});
    }
    products.push({...terms,sources,mappingComplete:true,inventoryAt:at,mappedAt:at,inventoryRevision:'x',
      mappingRevision:'x',available:true,sharedClear:true,stayAllowed:true});
  }
  return {...scope,asOf:at,ttlMinutes:10,policy,products,quotes};
}
test('límites inclusivos y desviación de un centavo sin redondear',()=>{
  for(const web of [9500,9700])assert.deepEqual(compareBands(web,offers(10000,10300),policy).issues,[]);
  assert.deepEqual(compareBands(9499,offers(10000,10301),policy).issues,['OTA_SPREAD','DIRECT_OUTSIDE_BAND']);
  assert.equal(compareBands(9701,offers(10000,10300),policy).issues.length,1);
  const x=compareBands(1,offers(1,1),policy);
  assert.ok(x.issues.includes('NO_FEASIBLE_PRICE'));
});
test('compara la oferta más barata aunque sea de socio y separa públicos',()=>{
  const r=compareBands(9600,offers(10000,10200,9600),policy);
  assert.equal(r.floor,9600);
  assert.deepEqual(r.issues,['DIRECT_NOT_CHEAPEST','DIRECT_OUTSIDE_BAND']);
  assert.equal(r.spread[1].bps,null);
});
test('no admite una política que permita empate ni un importe cero',()=>{
  assert.throws(()=>compareBands(9600,offers(10000,10200),{...policy,minLeadBps:0}));
  assert.throws(()=>compareBands(9600,offers(0,10000),policy));
});
test('agrupa planes y habitaciones salvo anuncios individuales',()=>{
  const x=sample(); x.quotes=[];
  const r=planReads(x);
  assert.deepEqual([r.required,r.reused,r.batches.length],[16,0,5]);
  assert.equal(r.batches.flatMap(b=>b.checks).length,16);
  assert.deepEqual(r.issues,['MISSING_QUOTES']);
});
test('no mezcla políticas de cancelación, moneda, estancia ni huéspedes',()=>{
  for(const [k,v] of [['terms','fixed'],['currency','USD'],['party','family'],['depart','2032-01-14']]){
    const x=sample(); x.products[0][k]=v; x.quotes=[];
    assert.equal(planReads(x).batches.length,9);
  }
});
test('lecturas iguales se reutilizan sin ampliar permisos',()=>{
  const x=sample(); x.quotes.push({...x.quotes[0]});
  const r=monitor({alignment:x});
  assert.deepEqual(r.holds,[]);
  assert.equal(r.alignment.reused,16);
  assert.equal(r.alignment.batches.length,0);
  assert.equal(r.canExecute,false);
  assert.equal(r.canPublish,false);
});
test('mismo corte y dos precios contradictorios nunca se promedian',()=>{
  const x=sample();x.quotes.push({...x.quotes[0],total:9800});
  assert.deepEqual(planReads(x).issues,['CONFLICTING_QUOTES']);
});
test('después de un cambio solo se repite la lectura afectada',()=>{
  const x=sample();x.products[0].sources[1].changedAt=at;
  let r=planReads(x);
  assert.equal(r.reused,15);
  assert.deepEqual(r.batches[0].checks,[{unit:'A',meal:'room',slot:'first'}]);
  x.quotes[1].at=x.asOf='2032-01-10T12:00:01Z';
  assert.equal(planReads(x).batches.length,0);
});
test('otra cuenta, revisión, fecha futura o lectura vencida no sirven',()=>{
  for(const [k,v] of [['account','other'],['revision','prev'],['at','2032-01-10T12:00:01Z'],['at','2032-01-10T11:49:59Z']]){
    const x=sample(); x.quotes[0][k]=v;
    assert.equal(planReads(x).reused,15);
  }
});
for(const field of ['final','mandatoryIncluded','comparable','stackingChecked','selectionPassed','available','evidenceRef'])
  test('no valida sin '+field,()=>{
    const x=sample();x.quotes[0][field]=false;
    assert.ok(planReads(x).issues.includes('INCOMPLETE_QUOTE'));
  });
test('cuenta inactiva, sin mapear o pendiente nunca solicita reenvío',()=>{
  for(const [k,v] of [['active',false],['mapped',false],['pending',true]]){
    const x=sample();x.products[0].sources[1][k]=v;x.quotes.splice(1,1);
    const r=planReads(x);
    assert.equal(r.deferred,1);
    assert.equal(r.batches.length,0);
    assert.ok(r.issues.includes('SOURCE_UNVERIFIED'));
  }
});
test('aplaza lecturas con cruce de villa, inventario o mapeo no confirmado',()=>{
  for(const k of ['sharedClear','inventoryRevision','mappingRevision','mappingComplete','stayAllowed']){
    const x=sample();x.products[0][k]=false;x.quotes=[];
    assert.equal(planReads(x).deferred,4);
  }
});
test('no admite duplicados o estancias imposibles',()=>{
  const x=sample();x.products.push(x.products[0]);assert.throws(()=>planReads(x));
  x.products.pop();x.products[0].arrive='2032-02-30';assert.throws(()=>planReads(x));
});
test('el piloto del repositorio verifica su muestra sin convertirla en evidencia real',()=>{
  const root=fileURLToPath(new URL('./fixtures/rate-pilot/',import.meta.url));
  const manifest=JSON.parse(readFileSync(root+'pilot.json','utf8'));
  const pilot=prepareRatePilot(manifest,{root,now:Date.parse(manifest.policy.now)});
  assert.equal(pilot.status,'READY_FOR_SOURCE_REVIEW');
  assert.deepEqual(monitor({alignment:sample(),pilot}).holds,['PILOT_UNVERIFIED']);
});
test('enlaza escenarios, mapa y acuse con la misma cuenta y el mismo importe',()=>{
  const alignment=sample();
  alignment.products=alignment.products.slice(0,2);
  alignment.quotes=alignment.quotes.slice(0,8);
  const plans={},realizedBps={};
  const t={channel:'booking',account:'123',meals:['room','breakfast'],profiles:['public']};
  const campaign={name:'Test',from:'2032-01-11',to:'2032-01-11',units:['A'],targets:[t],
    table:'Test - OTA\nActive on channels\nBooking.com 123 Yes [ABC]\nTo send',readAt:'2032-01-10T11:58:00Z'};
  const distribution={...scope,source:'Kross',asOf:at,ttlMinutes:10,campaigns:[campaign],quotes:[]};
  const current={id:'current',scope:{hotel:'test',revision:'x',unit:'A',currency:'EUR',terms:'flex',
    party:'single',arrive:campaign.from,depart:'2032-01-12'},policy:{bands:policy,ttlMinutes:10,minAdvantage:10,
    minContribution:2000,maxMoveBps:1000,profiles:['first','second','third'],
    audiences:{first:'public',second:'public',third:'member'}},plans,realizedBps,at,
    inventory:{source:'Kross',revision:'x',at,free:true,blocked:false,sharedClear:true,stayAllowed:true},
    cooldownClear:true,pending:false,freeze:false,authorized:true,forecastVersion:'fixture'};
  for(const product of alignment.products){
    const meal=product.meal;
    Object.assign(product.sources[1],{channel:'booking',account:'123'});
    const quotes=alignment.quotes.filter(q=>q.meal===meal).map(q=>{
      if(q.slot==='first')Object.assign(q,{channel:'booking',account:'123'});
      if(meal==='breakfast')q.total+=1000;
      realizedBps[meal+'/'+q.slot]=500;
      return {...q,scope:current.scope,profile:q.slot,current:q.total,
        tax:300,commission:0,processing:0,food:meal==='room'?0:300,cleaning:100,other:0,displaced:0};
    });
    plans[meal]={quotes};
    distribution.quotes.push({...scope,meal,reference:'ABC',campaign:'Test',account:'123',channel:'booking',
      arrival:campaign.from,departure:current.scope.depart,unit:'A',at,profile:'public',final:true,
      stackingChecked:true,selectionPassed:true,equivalent:true,webTotal:quotes[0].total,
      channelTotal:quotes[1].total,expectedTotal:quotes[1].total});
  }
  const candidate=structuredClone(current);candidate.id='test';candidate.realizedBps['room/web']+=10;
  const run=()=>monitor({distribution,alignment,scenarios:[current,candidate]});
  assert.deepEqual(run().holds,[]);
  assert.equal(run().recommendation.decision,'REVIEW');
  distribution.quotes[0].webTotal--;
  assert.ok(run().holds.includes('DISTRIBUTION_SCOPE'));
  assert.equal(run().recommendation.decision,'HOLD');
  alignment.quotes[1].total++;
  assert.ok(run().holds.includes('ALIGNMENT_SCOPE'));
});
