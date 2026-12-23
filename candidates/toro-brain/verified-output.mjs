// Deterministic evidence output: generated prose is never promoted to verified fact.
export function verifiedOutput(result){
 if(result?.status!=='candidate_summary'&&result?.status!=='evidence_only')return {status:'unavailable',text:'Consulta no verificada; no se ejecutaron cambios.'};
 const rows=(Array.isArray(result.evidence)?result.evidence:[]).filter(e=>typeof e.text==='string'&&e.text.trim()&&typeof e.name==='string'&&!/password|contraseña|token|cvv|pasaporte|iban|@|(?:\d[ -]?){8,}/i.test(e.text));
 if(!rows.length)return {status:'no_evidence',text:'Sin evidencia autorizada; no equivale a cero.'};
 return {status:'evidence_only',text:rows.map(e=>`${e.name} · ${e.freshness==='fresh'?'Actualizado':e.freshness==='stale'?'Desactualizado':'Frescura desconocida'}\n${e.text}`).join('\n\n'),evidence:rows};
}
