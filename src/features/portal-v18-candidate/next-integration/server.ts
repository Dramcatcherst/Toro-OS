import 'server-only';
import type { ToroResolvedContext } from '@/features/context/types';
import { resolveToroContext,resolveToroContextWithSupabase } from '@/features/context/resolver';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { readPortalBrainRpc } from '@/lib/server/portal-read-rpc';
import { projectCanonicalBrainRpcBundle } from '@/features/brain/canonical-read';
import { buildCanonicalBrainProjection } from '@/features/brain/canonical-projection';
import type { BrainProjection } from '@/lib/brain-contracts';
import { validateToroInternalWorkRequest } from '@/features/actions/internal-work';
import { loadProjects } from './bridge.mjs';
import { loadWork } from './work-reader.mjs';
import { canReadHotelOperations, emptyHotelOperations, projectHotelTasks, projectOrganizationTasks,projectHotelKrossHealth } from '@/features/portal/hotel-operations';
import {portalWorkProjection,type PortalWorkInput} from '@/features/portal/portal-case';
import {canViewOwnerAttention} from '@/features/attention/owner-attention';
import {loadOwnerAttentionProjectionWithClient,ownerAttentionReadEnabled} from '@/features/attention/owner-attention-server';
export async function projects() {
 const client = await createServerSupabaseClient();
 // Reuse the existing cookie-aware resolver and the same request-bound client.
 return loadProjects({resolve:()=>resolveToroContext({mode:'organization'},client),read:(ctx:ToroResolvedContext)=>readPortalBrainRpc(ctx,client)});
}
export async function work({onContext,consultation=false}:{onContext?:(context:ToroResolvedContext|null)=>void;consultation?:boolean}={}) {
 const client = await createServerSupabaseClient();
 const ctx=await resolveToroContext({mode:'organization'},client);
 onContext?.(ctx);
 const includeOrganization=canReadHotelOperations(ctx)&&process.env.TORO_PORTAL_BRAIN_ORG_TASKS_ENABLED==="true";
 const result=await loadWork({
  resolve:()=>ctx,
  read:(context:ToroResolvedContext)=>readPortalBrainRpc(context,client,{organizationWork:includeOrganization}),
  canReadTasks:canReadHotelOperations,
  projectTasks:projectHotelTasks,projectOrganizationTasks,
  projectKross:projectHotelKrossHealth,
  projectBrainKnowledge: consultation?(context:ToroResolvedContext,value:Awaited<ReturnType<typeof readPortalBrainRpc>>):BrainProjection=>{
   const projection=buildCanonicalBrainProjection(projectCanonicalBrainRpcBundle(context,value),{purpose:'search'});
   // Only additional knowledge sources, not a second copy of projects/tasks or Kross.
   return {...projection,nodes:projection.nodes.filter(node=>node.kind==='knowledge'),edges:[],sources:[]};
  }:undefined
 });
 // One task source: the property-scoped block of the existing Brain envelope.
 // Owner Attention is a different canonical source and is never inferred from task access.
 const operations:PortalWorkInput['operations']=result.tasks.state==='denied'?null:
   {...emptyHotelOperations(result.tasks.state==='ready'?'ready':'unavailable'),readAt:result.generatedAt,
    tasks:result.tasks.state==='ready'?result.tasks:emptyHotelOperations('unavailable',result.tasks.state==='transport_unavailable'?'transport_unavailable':'unavailable').tasks};
 let attention:PortalWorkInput['attention']=null;
 if(ctx&&canReadHotelOperations(ctx)&&canViewOwnerAttention(ctx)){
   if(!ownerAttentionReadEnabled())attention={state:'disabled',projection:null};
   else {
     try { attention={state:'ready',projection:await loadOwnerAttentionProjectionWithClient(ctx,client)}; }
     catch { attention={state:'unavailable',projection:null}; }
     // The added source introduces another await. Re-check actor, role, scope,
     // and session even on provider error before releasing either source.
     const current=await resolveToroContextWithSupabase(client,{mode:'organization',orgId:ctx.orgId});
     if(!current||current.userId!==ctx.userId||current.orgId!==ctx.orgId||
        !canReadHotelOperations(current)||!canViewOwnerAttention(current))throw Error('Work context changed.');
   }
 }
 return {...result,brainKnowledge:result.brainKnowledge as BrainProjection|null,queue:portalWorkProjection({operations,attention,projects:result.projects,organizationTasks:canReadHotelOperations(ctx)?result.organizationTasks??"disabled":null})};
}
// Server-only; do not expose as a new endpoint or action until reviewed.
export async function createTask(input:unknown) {
 return createTaskVerified(input);
}

// Candidate server-only composition; no new public endpoint.
export async function createTaskVerified(input: unknown) {
 const parsed = validateToroInternalWorkRequest(input);
 if (!parsed.ok) return {state:'invalid',requiresReadback:false};
 // Existing writer resolves its own context; do not invoke it from this candidate
 // until it supports an expected actor/org bound to its actual write session.
 return {state:'unavailable',requiresReadback:false};
}
