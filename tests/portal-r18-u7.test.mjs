import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {coverage,receptionDays,roster} from '../src/features/portal-v18-candidate/next-integration/coverage.ts';
import {portalAgents,parsePortalAgent,portalVisibleAgents,portalAvailableViews} from '../src/features/portal/portal-navigation-state.ts';
const catalog=JSON.parse(readFileSync(new URL('../data/toro_capability_catalog_seed.json',import.meta.url)));
test('54 unique capability records',()=>{
 assert.equal(catalog.capabilities.length,54);
 assert.equal(new Set(catalog.capabilities.map(x=>x.key)).size,54);
 for(const c of catalog.capabilities)assert.ok(c.name&&c.key&&catalog.statuses.includes(c.status));
});
test('seven identities and no expanded role',()=>{
 assert.deepEqual(portalAgents.map(a=>a.name),['TORO','TERE','RICO','FIONA','SKY','SOBRESITO','LAIKA']);
 for(const a of portalAgents)assert.equal(parsePortalAgent(a.name),a.name);
 assert.equal(parsePortalAgent('unknown'),'');
 assert.equal(portalVisibleAgents(portalAvailableViews(true),'contributor').length,0);
 assert.equal(portalVisibleAgents(new Set(),'management').length,0);
});
const time=new Date('2026-01-10T11:00Z');
const forecast=['*Previsión de recepción*',...['Hoy','Mañana','Pasado mañana'].map((k,i)=>k+' · '+(i+1)+' llegadas, 4 continúan, 2 salidas (corte 10/01 04:45 CR)'),'No confirma disponibilidad ni presencia.'].join('\n');
test('one authorized projection for three days',()=>{
 assert.deepEqual(receptionDays(forecast,time).days.map(d=>d.arrivals),[1,2,3]);
 assert.ok(coverage(forecast,time).includes('No confirma presencia ni disponibilidad.'));
});
for(const [name,payload,now] of [
 ['outdated',forecast,new Date('2026-01-10T16:45Z')],['future',forecast,new Date('2026-01-10T10:44Z')],
 ['missing day',forecast.replace('Mañana','otro')],['mixed',forecast.replace('04:45','04:40')],
 ['invalid',forecast.replace('4 continúan','99 continúan')],['no source',null],
 ['wrong date',forecast.replaceAll('10/01','09/01')],['bad clock',forecast,new Date(NaN)]
])test(name,()=>assert.equal(receptionDays(payload,now??time),null));
const raw='*TITULARES · 10/01/2026*\nAsignaciones · 1 · 2 pax\n#2 · Ejemplo\nKross · 10/01 04:45 CR · presencia sin confirmar';
test('roster accepts fresh examples only',()=>{
 assert.equal(roster(raw,'2026-01-10',time),raw);
 for(const bad of [raw.replace('1 · 2','2 · 2'),raw.replace('04:45','04:00'),raw.replace('04:45','05:01'),raw.replace('Kross · 10/01','Kross · 41/00'),raw+'\nextra'])assert.equal(roster(bad,'2026-01-10',time),'');
});
test('CR year rollover: service date separate from observation date',()=>{
 const now=new Date('2027-01-01T05:58Z');
 const name='*TITULARES · 01/01/2027*\nAsignaciones · 1 · 2 pax\n#1 · Ejemplo\nKross · 31/12 23:40 CR · presencia sin confirmar';
 assert.equal(roster(name,'2027-01-01',now,1),name);
 for (const i of [-1,0,2,3]) assert.equal(roster(name,'2027-01-01',now,i),'');
 assert.equal(roster(name,'2027-01-01',new Date('2027-01-01T06:01Z'),0),'');
});
