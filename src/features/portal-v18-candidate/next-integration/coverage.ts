export function receptionDays(value:unknown,now=new Date()){
 const unavailable=null;
 if(!Number.isFinite(now.getTime())||typeof value!=="string"||value.length>800)return unavailable;
 const lines=value.split("\n");
 if(lines.length!==5||lines[0]!=="*Previsión de recepción*"||lines[4]!=="No confirma disponibilidad ni presencia.")return unavailable;
 const today=new Date(now.getTime()-21600000);
 let stamp="";
 const result=[];
 for(const [i,label] of ["Hoy","Mañana","Pasado mañana"].entries()){
  const row=lines[i+1].match(/^(Hoy|Mañana|Pasado mañana) · (\d{1,2}) llegadas, (\d{1,2}) continúan, (\d{1,2}) salidas \(corte (\d\d)\/(\d\d) (\d\d):(\d\d) CR\)$/);
  if(!row||row[1]!==label||row.slice(2,5).some(x=>+x>60)||row.slice(2,5).every(x=>+x===0))return unavailable;
  const [, ,a,b,c,d,m,h,min]=row;
  const age=today.getTime()-Date.UTC(today.getUTCFullYear(),+m-1,+d,+h,+min);
  const cut=d+"/"+m+" "+h+":"+min;
  if(+d!==today.getUTCDate()||+m!==today.getUTCMonth()+1||+h>23||+min>59||age<0||age>=21600000||(stamp&&stamp!==cut))return unavailable;
  stamp=cut;
  result.push({label,arrivals:+a,staying:+b,departures:+c});
 }
 return {stamp,days:result};
}

export function coverage(value:unknown,now=new Date()){
 const result=receptionDays(value,now);
 if(!result)return "Previsión pendiente de verificación.";
 return "Previsión por grupos · "+result.stamp+" CR - "+result.days.map(d=>d.label+" · Llegadas "+d.arrivals+" · Continúan "+d.staying+" · Salidas "+d.departures).join(" / ")+". No confirma presencia ni disponibilidad.";
}

export function roster(raw:unknown,day:string,now=new Date(),offset=0){
 if(![0,1,2].includes(offset)||!Number.isFinite(now.getTime())||typeof raw!=="string"||raw.length>12000||/[\u0000-\u0009\u000b-\u001f\u202a-\u202e]/.test(raw))return "";
 const lines=raw.split("\n");
 if(lines[0]!=="*TITULARES · "+day.split("-").reverse().join("/")+"*")return "";
 const n=lines[1]?.match(/^Asignaciones · (\d+) · \d+ pax$/);
 const cut=lines.at(-1)?.match(/^Kross · (\d\d)\/(\d\d) (\d\d):(\d\d) CR · presencia sin confirmar$/);
 if(!cut||!n||+n[1]<1||+n[1]>160||lines.slice(2,-1).filter(Boolean).length!==+n[1])return "";
 const local=new Date(now.getTime()-21600000);
 const age=local.getTime()-Date.UTC(local.getUTCFullYear(),+cut[2]-1,+cut[1],+cut[3],+cut[4]);
 if(+cut[1]!==local.getUTCDate()||+cut[2]!==local.getUTCMonth()+1||+cut[3]>23||+cut[4]>59||age<0||age>=3600000||new Date(local.getTime()+86400000*offset).toISOString().slice(0,10)!==day)return "";
 return raw;
}

/** Count assignments from the existing authorized roster, never infer people from groups. */
export function sameCutDepartures(list:string,day:string,stamp:string){
 if(!list.endsWith("Kross · "+stamp+" CR · presencia sin confirmar"))return null;
 const rows=list.split("\n").slice(2,-1).filter(Boolean);
 const ends=rows.map(row=>row.match(/ · \d{2}\/\d{2} → (\d{2}\/\d{2})$/)?.[1]);
 if(!ends.length||ends.some(end=>!end))return null;
 return ends.filter(end=>end===day.slice(8)+"/"+day.slice(5,7)).length;
}
