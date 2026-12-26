import "server-only";
import {canCreateToroInternalWork,validateToroInternalWorkRequest} from "./internal-work";
import type {ToroResolvedContext} from "@/features/context/types";
import {resolveToroContext} from "@/features/context/resolver";
import {createServerSupabaseClient} from "@/lib/supabase/server";
import {z} from "zod";

export function directionAllowed(ctx:ToroResolvedContext|null){
 const userId = process.env.TORO_DIRECTION_USER_ID;
 const orgId = process.env.TORO_DIRECTION_ORG_ID;
 if (!userId || !orgId || !ctx) return false;
 return process.env.VERCEL_ENV==="preview" && process.env.TORO_LOGIN_PROVIDER==="supabase" &&
 ctx?.userId===userId && ctx.orgId===orgId &&
 canCreateToroInternalWork(ctx) && ctx.membership?.roles.includes("ADMIN") && ctx.membership.roles.includes("GERENCIA");
}
const schema=z.object({title:z.string().trim().min(3).max(180).regex(/^[^\u0000-\u001f\u007f]+$/),requestId:z.string().uuid()}).strict();
export async function directionTask(req:Request){
 const reply=(state:string,status:number)=>Response.json({state},{status,headers:{"Cache-Control":"private, no-store"}});
 if(req.method!=="POST"||req.headers.get("origin")!==new URL(req.url).origin||req.headers.get("sec-fetch-site")!=="same-origin"||
 req.headers.has("Next-Action")||req.headers.get("content-type")!=="application/json"||req.headers.get("x-toro-action")!=="create-task")return reply("forbidden",403);
 const size=Number(req.headers.get("content-length"));
 if(!Number.isSafeInteger(size)||size<1||size>2048)return reply("invalid",400);
 try{
 const parsed=schema.safeParse(await req.json().catch(()=>null));
 if(!parsed.success)return reply("invalid",400);
 const {title,requestId}=parsed.data;
 if(!validateToroInternalWorkRequest({action:"project.followup",title,projectKey:"toro_executive_control",idempotencyKey:"portal:"+requestId}).ok)return reply("invalid",400);
 const client=await createServerSupabaseClient();
 const ctx=await resolveToroContext({mode:"organization"},client);
 if(!directionAllowed(ctx))return reply("forbidden",403);
 const {data,error}=await client.rpc("toro_portal_task_create_v1",{p_title:title,p_request:requestId});
 if(error)return reply("unavailable",503);
 if(data?.state==="conflict")return reply("conflict",409);
 if(!z.string().uuid().safeParse(data?.id).success||!["created","replayed"].includes(data?.state))return reply("unavailable",503);
 return reply(data.state,data.state==="created"?201:200);
 }catch{return reply("unavailable",503)}
}
