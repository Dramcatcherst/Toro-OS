import assert from 'node:assert/strict'
globalThis.Deno={serve:()=>{},env:{get:()=>undefined}};
globalThis.fetch=async()=>{throw Error('Unexpected network')};
const {directResponse}=await import('./next/index.js')
for(const owner of [true,false])for(const fallback of [true,false]){
 const response=await directResponse({key:'mock_test',hash:'x',text:'¿Qué hay hoy?',history:[],staffName:owner?null:'Prueba',staffRead:!owner,owner,readHotel:async()=>null,request:async(_,opt)=>{
  const req=JSON.parse(opt.body);
  assert.match(req.instructions,/voseo natural/);
  assert.match(req.instructions,/tres puntos/);
  return Response.json({status:'completed',output:fallback?[{type:'function_call',name:req.tools[0].name,call_id:'id',arguments:'{}'}]:[{type:'message',role:'assistant',status:'completed',content:[{type:'output_text',text:'## **Hoy**\n\nHabitaciones 1 y 2'}]}]})
 }})
 if(fallback){assert.doesNotMatch(response,/Mau/);assert.match(response,/menú/)}
 else assert.equal(response,'*Hoy*\n\nHabitaciones #1 y #2')
}
console.log('Formato y respuesta de consulta fallida OK')
