import { createClient } from "npm:@supabase/supabase-js@2.120.0";
const origin="https://abtyrbqlqbsastmridzp.supabase.co";
const reply=(status:number,state:string)=>Response.json({state},{status,headers:{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
const handle=async(req:Request)=>{
 if(req.method!=="POST")return reply(405,"method");
 if(req.body!==null && req.headers.get("content-length")!=="0")return reply(400,"empty_body_required");
 const bearer=req.headers.get("authorization")||"";
 if(!/^Bearer [a-zA-Z0-9_.-]+$/.test(bearer)||bearer.length>16384)return reply(401,"sign_in");
 const jwt=bearer.slice(7);
 try{
  const client=createClient(origin,Deno.env.get("SUPABASE_ANON_KEY")!,{global:{headers:{Authorization:bearer}},auth:{autoRefreshToken:false,persistSession:false,detectSessionInUrl:false}});
  const user=await client.auth.getUser(jwt);
  if(user.error||!user.data.user)return reply(401,"sign_in");
  const token=await client.auth.getClaims(jwt);
  const claims=token.data?.claims;
  if(token.error||!claims||claims.sub!==user.data.user.id||claims.role!=="authenticated"||claims.iss!==origin+"/auth/v1"||!claims.session_id)return reply(401,"sign_in");
  if(!Array.isArray(claims.amr)||!claims.amr.some(a=>typeof a==="object"&&a!==null&&"method" in a&&["otp","magiclink"].includes(String(a.method))))return reply(403,"fresh_sign_in_required");
  const policy=await client.rpc("toro_login_policy_v1");
  if(policy.error)return reply(503,"unavailable");
  if(policy.data?.allowed!==true)return reply(403,"denied");
  if((policy.data.mfa!==false||user.data.user.app_metadata.toro_role==="FOUNDER"||user.data.user.factors?.some(f=>f.status==="verified"))&&claims.aal!=="aal2")return reply(403,"second_factor_required");
  return reply(200,"verified");
 }catch{return reply(503,"unavailable")}
};
const portalOrigin="https://toro.dreamcatcherhotel.com";
Deno.serve(async(req:Request)=>{
 const requestOrigin=req.headers.get("origin");
 const decorate=(response:Response,allow:boolean)=>{
  const headers=new Headers(response.headers);
  headers.append("Vary","Origin");
  if(allow)headers.set("Access-Control-Allow-Origin",portalOrigin);
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
 };
 if(requestOrigin!==null&&requestOrigin!==portalOrigin)return decorate(reply(403,"origin_denied"),false);
 if(req.method==="OPTIONS"&&requestOrigin===portalOrigin){
  if(req.headers.get("access-control-request-method")!=="POST")return decorate(reply(405,"method"),false);
  const requested=(req.headers.get("access-control-request-headers")??"").toLowerCase().split(",").map(h=>h.trim()).filter(Boolean);
  if(requested.some(h=>!["authorization","apikey"].includes(h)))return decorate(reply(403,"headers_denied"),false);
  return decorate(new Response(null,{status:204,headers:{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","Access-Control-Allow-Methods":"POST","Access-Control-Allow-Headers":"authorization, apikey"}}),true);
 }
 return decorate(await handle(req),requestOrigin===portalOrigin);
});
