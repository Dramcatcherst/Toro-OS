// Deterministic evidence output: generated prose is never promoted to verified fact.
export function verifiedOutput(result){
 if(result?.status!=='candidate_summary'&&result?.status!=='evidence_only')return {status:'unavailable',text:'Consulta no verificada; no se ejecutaron cambios.'};
 const sensitive = /password|contraseña|token|cvv|pasaporte|iban|@|(?:\d[ -]?){8,}/i;
 const normalized=(Array.isArray(result.evidence)?result.evidence:[]).filter(e=>e && typeof e.text==='string'&&e.text.trim()&&typeof e.name==='string'&&e.name.trim()&&!sensitive.test(e.text)&&!sensitive.test(e.name)).map(e=>({name:e.name,text:e.text,freshness:e.freshness==='fresh'||e.freshness==='stale'?e.freshness:'unknown'}));
 const unique=new Map();
 const rank={fresh:0,unknown:1,stale:2};
 for(const row of normalized){
  const key=JSON.stringify([row.name.trim(),row.text.trim()]);
  const previous=unique.get(key);
  if(!previous||rank[row.freshness]>rank[previous.freshness])unique.set(key,row);
 }
 const rows=[...unique.values()];
 if(!rows.length)return {status:'no_evidence',text:'Sin evidencia autorizada; no equivale a cero.'};
 return {status:'evidence_only',text:rows.map(e=>`${e.name} · ${e.freshness==='fresh'?'Actualizado':e.freshness==='stale'?'Desactualizado':'Frescura desconocida'}\n${e.text}`).join('\n\n'),evidence:rows};
}
