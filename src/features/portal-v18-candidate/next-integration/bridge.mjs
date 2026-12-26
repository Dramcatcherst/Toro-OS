import {projectEnvelope,interpretCreate} from '../canonical-r107.mjs';
export async function loadProjects({resolve,read}) {
 const ctx=await resolve(); if(!ctx) throw Error('Unauthenticated');
 const value=await read(ctx); return projectEnvelope(value,ctx);
}
export function verifyTaskResponse(result,request){
 const status={created:201,replayed:200,invalid:400,conflict:409,unauthenticated:401,forbidden:403,unavailable:503}[result?.state];
 const outcome=interpretCreate(status,{...result,canonicalWrite:'operations.tasks',externalWrite:false});
 if(outcome.requiresReadback && (result.task.taskKey!==`toro_intake:${request.idempotencyKey}`||result.task.title!==request.title.trim())) return {state:'unverified',requiresReadback:true};
 return outcome;
}
