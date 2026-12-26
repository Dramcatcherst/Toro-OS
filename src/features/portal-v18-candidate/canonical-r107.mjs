// Server-side adapter for the inspected portal-read-rpc-v1 envelope.
export function projectEnvelope(value, context) {
 if (!context?.userId || !context.orgId || context.mode !== 'organization' || context.requiresContextChoice !== false || context.canUseOrganizationData !== true || !context.allowedDataScopes?.includes('work_org') || context.membership?.orgId !== context.orgId || context.membership?.status !== 'active' || !context.membership.roles?.some(r=>['ADMIN','GERENCIA','JEFE_DEPARTAMENTO','AUDITOR'].includes(r))) throw Error('Unauthorized context');
 const source=value?.sources?.projects;
 if(value?.contract!=='portal-read-rpc-v1'||value.actorId!==context.userId||value.orgId!==context.orgId||!Number.isFinite(Date.parse(value.generatedAt))||source?.limit!==25||!Array.isArray(source.rows)||source.rows.length>25)throw Error('Invalid envelope');
 const seen=new Set(); const rows=source.rows.map(r=>{if(r.org_id!==context.orgId||typeof r.id!=='string'||!r.id||seen.has(r.id)||typeof r.project_name!=='string'||(Object.hasOwn(r,'owner_agent')&&r.owner_agent!==null&&typeof r.owner_agent!=='string'))throw Error('Invalid project');seen.add(r.id);return {id:r.id,title:r.project_name,status:r.status,priority:r.priority,area:r.business_area,...(Object.hasOwn(r,"owner_agent")?{ownerAgent:r.owner_agent}:{}),progress:r.completion_pct,needsRevalidation:r.needs_revalidation,sourceSystem:r.source_system,updatedAt:r.updated_at};});
 return {rows,limit:25,coverage:'bounded-not-certified-complete',generatedAt:value.generatedAt};
}
// Interpret existing endpoint responses, never send requests from this module.
export function interpretCreate(status, body){
 if((status===201&&body?.state==='created'||status===200&&body?.state==='replayed')&&body.canonicalWrite==='operations.tasks'&&body.externalWrite===false&&typeof body.task?.id==='string'&&body.task.id)return {state:body.state,taskId:body.task.id,requiresReadback:true};
 return {state:({400:'invalid',401:'unauthenticated',403:'forbidden',409:'conflict',503:'unavailable'})[status]??'unverified',requiresReadback:false};
}
