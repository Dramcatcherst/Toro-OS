import assert from 'node:assert/strict';
import test from 'node:test';
import {monitor} from '../scripts/revenue/review-pricing.mjs';
const occupancy={property:'Demo',from:'2030-02-01',to:'2030-02-01',business:'Fecha\tOCC\n2030-02-01\t1',guests:'Fecha\tHabitaciones ocupadas\n2030-02-01\t1'};
function sample(day, netas){
 const d='2030-02-0'+day;
 return {propiedad:'Demo',referencia:'demo/'+day,corte:d,ventana_base:d+'/'+d,base_observada:{netas,motor_netas:netas}};
}
const sales={baseline:sample(1,1),current:sample(2,2)};
test('usa ambos analizadores existentes y respeta el denominador',()=>{
 const r=monitor({occupancy,sales});assert.equal(r.occupancy.coverage.equal,1);assert.equal(r.sales.comparacion.motor_netas.variacion_pct,100);assert.deepEqual(r.holds,[]);
});
test('no mezcla cuentas de propiedades distintas',()=>assert.throws(()=>monitor({occupancy:{...occupancy,property:'Other'},sales}),/mezclar propiedades/));
test('sin ventanas comparables o con ocupación incoherente detiene la sugerencia',()=>{
 const r=monitor({occupancy:{...occupancy,guests:occupancy.guests.slice(0,-1)+'0'},sales:{baseline:sales.baseline}});
 assert.deepEqual(r.holds,['OCCUPANCY_MISMATCH','SALES_NOT_COMPARABLE']);
});
