import assert from 'node:assert/strict';
import test from 'node:test';
import {audit,benchmark,receipt,monitor,offer,metrics,forecastError,recommend} from '../scripts/revenue/review-pricing.mjs';
const at='2031-02-02T09:00:00-06:00';
const scope={hotel:'example',unit:'A',currency:'USD',terms:'flex',party:'2A',arrive:'2031-02-03',depart:'2031-02-04',revision:'v1'};
const profiles=['web','b','a','e'];
function fixture(){
 const plans={},realizedBps={};
 for(const meal of ['room','breakfast']){
  const quotes=profiles.map((profile,i)=>{
   const total=10000+2000*(meal==='breakfast')+2000*(i>0);
   realizedBps[meal+'/'+profile]=950;
   return {profile,meal,total,current:total,scope:{...scope},at,available:true,stackingChecked:true,final:true,selectionPassed:true,
    commission:i?1500:0,tax:1000,processing:200,cleaning:800,food:meal==='breakfast'?1200:0,other:0,displaced:0};
  });
  plans[meal]={quotes};
 }
 return {id:'current',policy:{minAdvantage:200,minContribution:2000,maxMoveBps:1000,ttlMinutes:15,profiles:profiles.slice(1)},
 inventory:{source:'Kross',revision:'v1',at,free:true,blocked:false,sharedClear:true,stayAllowed:true},cooldownClear:true,pending:false,freeze:false,authorized:true,scope:{...scope},at,plans,forecastVersion:'fixture',realizedBps};
}
test('la selección solo simula y no modifica las entradas',()=>{const s=fixture(),copy=structuredClone(s);assert.equal(audit(s).decision,'SIMULATE');assert.deepEqual(s,copy);assert.equal(offer(s.plans.room.quotes[0]),8000)});
for(const [name,change] of Object.entries({
 'precio directo empatado':s=>{s.plans.room.quotes[1].total=10000;s.policy.maxMoveBps=2500},
 'desayuno por debajo del coste':s=>s.plans.breakfast.quotes[1].food=2300,
 'perfil móvil ausente':s=>s.policy.profiles.push('mobile'),
 'cotización parcial':s=>s.plans.room.quotes[0].final=false,
 'motor inaccesible':s=>s.plans.breakfast.quotes[0].selectionPassed=false,
 'otra moneda':s=>s.plans.room.quotes[2].scope.currency='CRC',
 'ocupación distinta':s=>s.plans.room.quotes[2].scope.party='3A',
 'mezcla de fechas':s=>s.plans.room.quotes[2].scope.arrive='2031-02-02',
 'acumulación sin verificar':s=>s.plans.room.quotes[2].stackingChecked=false,
 'riesgo de villa':s=>s.inventory.sharedClear=false,
 'cambio concurrente':s=>s.inventory.revision='v2',
 'corte caducado':s=>s.inventory.at='2031-02-02T08:30:00-06:00',
 'bloqueo':s=>s.inventory.blocked=true,
 'sin autorización':s=>s.authorized=false,
 'sin disponibilidad':s=>s.inventory.free=false,
 'en tránsito':s=>s.pending=true,
 'límite de descuento':s=>s.plans.room.quotes[0].total=8500,
 'margen insuficiente':s=>s.policy.minContribution=8200,
 'sin segundo plan':s=>delete s.plans.breakfast,
 'pausa':s=>s.freeze=true
}))test(name,()=>{const s=fixture();change(s);assert.equal(audit(s).decision,'HOLD')});
test('costos faltantes no se asumen cero',()=>{const s=fixture();delete s.plans.room.quotes[1].commission;assert.throws(()=>audit(s))});
test('más venta sin contribución adicional conserva la tarifa',()=>{let x=fixture(),y=fixture();y.id='cheap';y.plans.room.quotes[0].total=9200;y.realizedBps['room/web']=975;assert.equal(recommend([x,y]).id,'current');y.realizedBps['room/web']=1300;assert.equal(recommend([x,y]).id,'cheap');y.realizedBps['room/web']=5000;assert.throws(()=>recommend([x,y]))});
test('protege contra distinta referencia y selección fallida',()=>{let x=fixture(),y=fixture();y.id='candidate';y.realizedBps['room/web']=1100;x.plans.room.quotes[0].selectionPassed=false;assert.equal(recommend([x,y]).decision,'HOLD');y.scope.currency='MXN';assert.throws(()=>recommend([x,y]))});
test('acuse, precio observable y selección son hechos diferentes',()=>{const x={acknowledged:true,reference:'test',expected:16000,publicTotal:16000,webTotal:12000,equivalent:true,observedAt:at,sentAt:'2031-02-02T08:58:00-06:00',selectionPassed:true};
 for(const [extra,status] of [[{},'VERIFIED'],[{reference:''},'PENDING'],[{selectionPassed:false},'CHECKOUT_ALERT'],[{publicTotal:17100},'DRIFT'],[{publicTotal:12000},'PARITY_ALERT'],[{equivalent:false},'UNVERIFIED'],[{sentAt:at},'UNVERIFIED']])assert.equal(receipt({...x,...extra}),status)});
test('mercado y sensibilidad',()=>{assert.deepEqual(benchmark([40,90,120,300].map((total,i)=>({hotel:String(i),total}))),{n:4,median:105,range:[90,120]});assert.equal(benchmark([]).median,null)});
test('métricas ponderadas, cancelaciones y cierre inválido',()=>{const d={date:'2031-02-01',available:10,sold:4,direct:3,roomRevenue:50000,contribution:31000,newBookings:3,cancellations:2,closed:true};let m=metrics([d]);assert.equal(m.occupancy,.4);assert.equal(m.adr,12500);assert.equal(m.revpar,5000);assert.equal(m.directShare,.75);assert.equal(m.contributionPerAvailable,3100);assert.equal(m.pickup,1);assert.throws(()=>metrics([d,d]));assert.throws(()=>metrics([{...d,closed:false}]))});
test('pronóstico y cierre real con horizonte válido',()=>{const z={date:'2031-02-08',asOf:'2031-02-01',lead:7,actual:9,forecast:6,closed:true};assert.equal(forecastError([z])[7].mae,3);assert.throws(()=>forecastError([{...z,lead:30}]))});
test('pares sin duplicados',()=>{const p={date:'2031-02-03',unit:'A',room:10700,breakfast:13900};assert.equal(monitor({pairs:[p]}).pairs[0].extra,3200);assert.throws(()=>monitor({pairs:[p,p]}))});
test('emite alerta si el desayuno es más barato que la habitación sola',()=>{
 const x=monitor({pairs:[{date:'2031-02-03',unit:'A',room:10300,breakfast:10200}]});
 assert.equal(x.alerts[0].code,'BREAKFAST_PRICE');assert.equal(x.summary[0].minExtra,-100);
});
test('fechas pasadas se bloquean y nunca se autoriza un envío',()=>{
 const s=fixture();s.scope.arrive='2031-01-31';assert.ok(audit(s).issues.includes('FECHA_PASADA'));assert.throws(()=>monitor({}));
});
test('acusa solo si la confirmación es explícita',()=>{assert.equal(receipt({acknowledged:'false',reference:'x'}),'PENDING')});
test('solo permite corregir una diferencia si mejora el neto y conserva el margen',()=>{
  const x=fixture();
  x.policy.bands={minLeadBps:300,maxLeadBps:500,maxSpreadBps:300};
  x.policy.maxMoveBps=2000;
  x.policy.audiences={a:'public',b:'public',e:'public'};
  const y=structuredClone(x);y.id='aligned';
  for(const plan of Object.values(y.plans))plan.quotes[0].total=plan.quotes[1].total*0.96;
  assert.equal(recommend([x,y]).id,'aligned');
  y.plans.room.quotes[1].total+=400;
  assert.equal(recommend([x,y]).id,'current');
  y.plans.room.quotes[1].total-=400;
  y.realizedBps['room/web']=1;
  assert.equal(recommend([x,y]).id,'current');
  assert.ok(monitor({scenarios:[x,y]}).holds.includes('MISSING_ALIGNMENT'));
});
