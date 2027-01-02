import test from 'node:test';
import assert from 'node:assert/strict';
import {parseActive,reconcile} from '../scripts/revenue/reconcile-kross.mjs';
import {monitor} from '../scripts/revenue/review-pricing.mjs';
const table='Test - OTA\nChannel ID Sent Actions\nActive on channels\nBooking.com\t123\tYes [ABC]\nTo send\nBooking.com\t123\tYes [ABC]\tSend to Booking.com\nTo be canceled';
function fixture() {
  const property='Demo', revision='r1', asOf='2030-04-10T10:00:00-06:00';
  const t={channel:'booking',account:'123',meals:['room'],profiles:['public']};
  const c={name:'Test',from:'2030-04-12',to:'2030-04-12',units:['U'],targets:[t],table,readAt:'2030-04-10T09:50:00-06:00'};
  const q={property,revision,arrival:c.from,departure:'2030-04-13',campaign:'Test',channel:'booking',
    account:'123',unit:'U',meal:'room',profile:'public',reference:'ABC',at:'2030-04-10T09:58:00-06:00',
    equivalent:true,stackingChecked:true,final:true,selectionPassed:true,webTotal:9000,channelTotal:10000,expectedTotal:10000};
  return {source:'Kross',property,revision,asOf,ttlMinutes:15,campaigns:[c],quotes:[q]};
}
test('no duplica la fila de envío con acuse',()=>{
  const r=reconcile(fixture());assert.equal(r.acknowledged,1);assert.equal(r.verified,1);assert.equal(r.next,'REVIEW');
});
test('no cuenta un acuse solo en To send',()=>{
  const x=fixture();x.campaigns[0].table=table.replace('Booking.com\t123\tYes [ABC]\n','');
  assert.equal(reconcile(x).acknowledged,0);assert.equal(reconcile(x).verified,0);
});
test('dos cuentas y un perfil sin observar quedan pendientes',()=>{
 const x=fixture();x.campaigns[0].targets.push({...x.campaigns[0].targets[0],account:'456'});
 const r=reconcile(x);assert.equal(r.expected,2);assert.equal(r.acknowledged,1);assert.ok(r.issues.includes('MISSING_ACK'));
});
test('cada noche, unidad, perfil y plan requiere su propia cotización',()=>{
 const x=fixture(),c=x.campaigns[0];c.to='2030-04-13';c.units.push('B');c.targets[0].profiles.push('mobile');c.targets[0].meals.push('breakfast');
 const r=reconcile(x);assert.equal(r.expected,16);assert.equal(r.verified,1);assert.equal(r.next,'HOLD');
});
test('no oculta una caída de conversión por una diferencia de precio',()=>{
 const x=fixture();Object.assign(x.quotes[0],{channelTotal:9000,selectionPassed:false});
 const r=reconcile(x);assert.deepEqual(r.counts,{PARITY_ALERT:1,DRIFT:1,CHECKOUT_ALERT:1});
});
test('la fila duplicada o un formato desconocido detiene el análisis',()=>{
 assert.throws(()=>parseActive(table,'Another'));
 assert.throws(()=>parseActive(table.replace('Yes','Unknown'),'Test'));
 const x=fixture();x.quotes.push(x.quotes[0]);assert.throws(()=>reconcile(x));
});
for(const [field,value,code] of [
 ['revision','r0','SCOPE'],['property','Other','SCOPE'],['reference','XYZ','SCOPE'],
 ['departure','2030-04-14','SCOPE'],['final',false,'INCOMPLETE_TOTAL'],['channelTotal',null,'INCOMPLETE_TOTAL'],
 ['at','2030-04-10T09:49:00-06:00','STALE_QUOTE'],['at','2030-04-10T10:01:00-06:00','STALE_QUOTE'],
 ['stackingChecked',false,'INCOMPLETE_TOTAL']]){
 test('retiene '+field+' '+value,()=>{const x=fixture();x.quotes[0][field]=value;const r=reconcile(x);assert.ok(r.issues.includes(code));assert.equal(r.verified,0)});
}
test('un 403 bloquea decisiones aunque la cotización diga que funciona',()=>{
 const distribution=fixture();distribution.checkout=[{property:'Demo',revision:'r1',at:distribution.asOf,passed:true,httpStatus:403}];
 const r=monitor({distribution,scenarios:[{scope:{hotel:'Demo'}}]});assert.equal(r.recommendation.decision,'HOLD');assert.ok(r.holds.includes('CHECKOUT_ALERT'));
});
test('un acuse no acredita ninguna venta ni el precio público',()=>{
 const x=fixture();delete x.quotes;const r=monitor({distribution:x});assert.equal(r.distribution.acknowledged,1);
 assert.equal(r.distribution.verified,0);assert.deepEqual(r.holds,['MISSING_QUOTES']);assert.equal(r.metrics,undefined);
});
test('una estancia fuera de alcance no puede aprobarse',()=>{
 const x=fixture();x.quotes[0].unit='Other';assert.throws(()=>reconcile(x));
});
test('un acuse anterior distinto requiere revisión',()=>{
 const x=fixture();x.campaigns[0].targets[0].previousReference='DEF';assert.ok(reconcile(x).issues.includes('REFERENCE_CHANGED'));
});
function probe(passed, probe, product='sample') {
  return {property:'Demo',revision:'r1',probe,product,passed,at:fixture().asOf,
    httpStatus:passed?200:403,nextStepVisible:passed};
}
test('dos sesiones comparables con distinto resultado',()=>{
  const x=fixture();x.checkout=[probe(false,'a'),probe(true,'b')];
  const r=reconcile(x);
  assert.equal(r.checkout.result,'DIFFERS_BY_SESSION');
  assert.equal(r.canExecute,false);
  assert.equal(r.canPublish,false);
});
test('un comentario, otro producto o un reintento en la misma sesión no equivalen a otra prueba',()=>{
  const x=fixture();
  x.checkout=[probe(false,'a'),probe(true,'a'),probe(true,'b','other'),{...probe(true,'b'),source:'reported'}];
  const r=reconcile(x);
  assert.equal(r.checkout.result,'FAILURE_OBSERVED');
  assert.equal(r.checkout.ignored,1);
});
test('una respuesta 200 sin avanzar no acredita el recorrido',()=>{
  const x=fixture();x.checkout=[{...probe(true,'a'),nextStepVisible:false}];
  assert.equal(reconcile(x).checkout.failed,1);
});
test('la evidencia parcial del comparador conserva el bloqueo',()=>{
  const distribution=fixture();
  for(const pilot of [{status:'REVIEW_INCOMPLETE'}, {version:1,status:'READY_FOR_SOURCE_REVIEW',dataMode:'synthetic'}]){
    const r=monitor({distribution,pilot});
    assert.ok(r.holds.includes('PILOT_UNVERIFIED'));
    assert.equal(r.canExecute,false);
  }
});
test('un informe completo no otorga autoridad de ejecución',()=>{
  const distribution=fixture();
  const pilot={version:1,status:'READY_FOR_SOURCE_REVIEW',dataMode:'observed',evaluatedAt:distribution.asOf,
    evidence:{required:2,verified:2,issues:[]},canPublish:false,canExecute:false,canPersist:false,
    comparison:{dataMode:'observed',status:'COMPARISON_PREPARED',coverage:{complete:true,expectedSlots:2,usableSlots:2}}};
  assert.deepEqual(monitor({distribution,pilot}).holds,[]);
  pilot.canExecute=true;
  assert.deepEqual(monitor({distribution,pilot}).holds,['PILOT_UNVERIFIED']);
});
test('evita consultas de otras cuentas con mapa vigente sin ocultar faltantes',()=>{
  const x=fixture();const c=x.campaigns[0];c.units.push('V');
  assert.equal(reconcile(x).expected,2);
  Object.assign(c.targets[0],{units:['U'],mappingRevision:x.revision,mappedAt:c.readAt});
  const r=reconcile(x);
  assert.equal(r.expected,1);
  assert.deepEqual(r.issues,[]);
  c.targets[0].mappingRevision='previous';
  assert.ok(reconcile(x).issues.includes('MAPPING_UNVERIFIED'));
  for(const units of [[],['U','U'],['X']]){
    c.targets[0].units=units;
    assert.throws(()=>reconcile(x));
  }
});
