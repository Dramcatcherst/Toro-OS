import { createClient } from "npm:@supabase/supabase-js@2.120.0";
const origin="https://abtyrbqlqbsastmridzp.supabase.co";
const reply=(status:number,state:string)=>Response.json({state},{status,headers:{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
Deno.serve(async(req:Request)=>{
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
});