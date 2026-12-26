type Day={label:string,arrivals:number,staying:number,departures:number};
export function shiftQuery(days:readonly Day[],question:string,previous=0){
 const q=question.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().replace(/[¿?.,!¡]/g,"");
 const index=/pasado manana/.test(q)?2:/manana/.test(q)?1:/hoy/.test(q)?0:previous;
 const d=days[index];
 const fail={index:previous,text:"Solo puedo consultar llegadas, salidas y grupos que continúan. Prueba «¿Cuántos salen mañana?»"};
 if(!d||!q||!q.split(/\s+/).every(x=>/^(y|el|de|del|los|las|para|en|que|hay|cuant[oa]s?|grupos?|hoy|manana|pasado|resumen|turno|llegan?|llegadas?|salen?|salidas?|continuan?|quedan?|se|alojados?)$/.test(x)))return fail;
 const fields=[[/llega/,"Llegadas",d.arrivals],[/continua|quedan?|alojados/,"Continúan",d.staying],[/sale|salida/,"Salidas",d.departures]] as const;
 const selected=fields.filter(([re])=>re.test(q));
 if(!selected.length&&!/resumen|turno|hoy|manana/.test(q))return fail;
 return {index,text:d.label+" · "+(selected.length?selected:fields).map(([,name,n])=>name+" "+n).join(" · ")};
}