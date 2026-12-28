import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { createHmac } from "node:crypto";
const origin="https://abtyrbqlqbsastmridzp.supabase.co";
const reply=(status:number, body:unknown={ok:false})=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
Deno.serve(async (req:Request)=>{
 if(req.method!=="POST")return reply(405);
 if(req.headers.has("origin")||req.headers.get("content-type")?.split(";")[0]!=="application/json")return reply(403);
 const size=Number(req.headers.get("content-length"));
 if(!Number.isInteger(size)||size<2||size>2048)return reply(400);
 const obj=await req.json().catch(()=>null);
 if(!obj||typeof obj.identifier!=="string"||typeof obj.password!=="string"||!obj.password.length||obj.password.length>128||
 Object.keys(obj).some(k=>!["identifier","password","otp"].includes(k))||
 (obj.otp!==undefined&&(typeof obj.otp!=="string"||!/^\d{6}$/.test(obj.otp))))return reply(400);
 const id=obj.identifier.trim().toLowerCase();
 if(id.length>254||!/^([a-z0-9._-]{3,64}|[^\s@]+@[^\s@]+\.[^\s@]+)$/.test(id))return reply(400);
 const key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),anon=Deno.env.get("SUPABASE_ANON_KEY");
 if(!key||!anon||Deno.env.get("SUPABASE_URL")?.replace(/\/$/,"")!==origin)return reply(503);
 const opts={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
 const auth=createClient(origin,anon,opts).auth;
 // This client stays inside Supabase. Never forward caller headers or provider errors.
 const directory=createClient(origin,key,opts);
 const hash=(v:string)=>createHmac("sha256",key).update("toro-access-v1:"+v).digest("hex");
 const hashes={p_subject_hash:hash("id:"+id),p_network_hash:hash("net:"+(req.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim()||"unknown"))};
 let issued=false,keep=false;
 try{
  const audit=async(outcome:string)=>{
   const {error}=await directory.rpc("record_login_attempt",{...hashes,p_outcome:outcome});
   if(error)throw Error("audit");
  };
  const limit=await directory.rpc("check_login_rate_limit",hashes);
  if(limit.error)return reply(503);
  if(limit.data?.allowed!==true)return reply(429);
  const deny=async()=>{await audit("invalid");return reply(401)};
  let email=id,expected="";
  if(!id.includes("@")){
   const row=await directory.from("app_users").select("id").eq("username",id).eq("status","active").maybeSingle();
   if(row.error)return reply(503);
   if(!row.data)return await deny();
   expected=row.data.id;
   const owner=await directory.auth.admin.getUserById(expected);
   if(!owner.data.user?.email||owner.data.user.id!==expected)return await deny();
   email=owner.data.user.email;
  }
  if(email.toLowerCase().endsWith("@dreamteam.internal"))return await deny();
  const login=await auth.signInWithPassword({email,password:obj.password});
  const user=login.data.user;
  issued=Boolean(login.data.session);
  if(!issued||login.error||!user||!user.email_confirmed_at||(expected&&user.id!==expected)||user.app_metadata.force_password_change)return await deny();
  const policy=await directory.rpc("toro_login_policy_v1",{p_user:user.id});
  if(policy.error)return reply(503);
  if(policy.data?.allowed!==true)return await deny();
  const factors=await auth.mfa.listFactors();
  if(factors.error)return reply(503);
  const factor=factors.data.totp.find(f=>f.status==="verified");
  const need=user.app_metadata.toro_role==="FOUNDER"||user.app_metadata.mfa_required===true||factors.data.all.some(f=>f.status==="verified")||policy.data.mfa!==false;
  if(need){
   if(!factor)return reply(403,{enrollmentRequired:true});
   if(!obj.otp)return reply(401,{requiresOtp:true});
   const check=await auth.mfa.challengeAndVerify({factorId:factor.id,code:obj.otp});
   if(check.error)return await deny();
   const level=await auth.mfa.getAuthenticatorAssuranceLevel();
   if(level.error||level.data.currentLevel!=="aal2")return await deny();
  }
  const session=(await auth.getSession()).data.session;
  if(!session||session.user.id!==user.id)return await deny();
  await audit("success");
  const response=reply(200,{ok:true,userId:user.id,access_token:session.access_token,refresh_token:session.refresh_token});
  keep=true;
  return response;
 }catch{return reply(503)}
 finally{if(issued&&!keep)await auth.signOut({scope:"local"}).catch(()=>{});}
});