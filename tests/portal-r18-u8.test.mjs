import {test} from "node:test";
import assert from "node:assert/strict";
import {shiftQuery} from "../src/features/portal-v18-candidate/next-integration/shift-query.ts";
const days=["Hoy","Mañana","Pasado mañana"].map((label,i)=>({label,arrivals:i+1,staying:2,departures:2-i}));
test("Mantiene el día y cambia de indicador",()=>{
 const first=shiftQuery(days,"¿Cuántos salen mañana?");
 assert.equal(first.text,"Mañana · Salidas 1");
 assert.equal(shiftQuery(days,"¿Y cuántos llegan?",first.index).text,"Mañana · Llegadas 2");
 assert.equal(shiftQuery(days,"salidas pasado mañana").text,"Pasado mañana · Salidas 0");
});
test("No presume datos ni ejecuta acciones",()=>{
 for(const q of ["cancela las llegadas","ventas","hoy a las 5","salidas el viernes",""])assert.match(shiftQuery(days,q).text,/Solo puedo/);
 assert.match(shiftQuery([],"hoy").text,/Solo puedo/);
});