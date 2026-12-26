import {afterEach, expect, it, vi} from "vitest";
import {NextRequest} from "next/server";
import {changePortalPassword, dreamTeamLogin} from "./dreamteam-login";
import {CANONICAL_ORIGIN} from "./direct-access";
import {POST as logout} from "@/app/api/auth/logout/route";

vi.mock("@/features/context/resolver",()=>({
  resolveToroContextWithSupabase:async()=>({userId:"fixture",orgId:"fixture-org"}),
}));
afterEach(()=>{vi.unstubAllGlobals();vi.unstubAllEnvs();});

const origin="https://portal.invalid";
const headers={origin,"content-type":"application/json","sec-fetch-site":"same-origin","x-vercel-forwarded-for":"192.0.2.9"};
const credentials={identifier:"fixture",password:"current-synthetic"};
const newPassword="replacement-synthetic";

function setup(){
  vi.stubEnv("TORO_DEPLOYMENT_MODE","portal");
  vi.stubEnv("VERCEL_ENV","preview");
  vi.stubEnv("TORO_LOGIN_PROVIDER","supabase");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL",CANONICAL_ORIGIN);
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY","synthetic-public-config");
  vi.stubEnv("AUTH_FINGERPRINT_SECRET","synthetic-fingerprint-for-local-tests");
  const user={id:"fixture",app_metadata:{}};
  const requests:Request[]=[];
  vi.stubGlobal("fetch",async(input:RequestInfo|URL,init?:RequestInit)=>{
    const req=new Request(input,init);
    requests.push(req);
    const url=new URL(req.url);
    if(url.origin!==CANONICAL_ORIGIN)throw new Error("Unexpected provider");
    switch(url.pathname){
      case "/rest/v1/rpc/check_login_rate_limit":return Response.json({allowed:true});
      case "/rest/v1/rpc/record_login_attempt":return Response.json(null);
      case "/auth/v1/token":return Response.json({user,access_token:"synthetic-token",refresh_token:"synthetic-refresh",expires_in:3600,token_type:"bearer"});
      case "/auth/v1/user":return Response.json(user);
      case "/auth/v1/logout":return new Response(null,{status:204});
      default:throw new Error("Unexpected request");
    }
  });
  return requests;
}

it("uses the installed Supabase SDK for fresh authentication, replacement and local logout",async()=>{
  const calls=setup();
  const response=await changePortalPassword(new Request(origin+"/api/auth/password",{
    method:"POST",headers:{...headers,"x-toro-action":"change-password"},
    body:JSON.stringify({...credentials,newPassword}),
  }));
  expect(calls.map(r=>new URL(r.url).pathname)).toEqual([
    "/rest/v1/rpc/check_login_rate_limit","/auth/v1/token","/rest/v1/rpc/record_login_attempt","/auth/v1/user","/auth/v1/logout",
  ]);
  expect(calls[3].method).toBe("PUT");
  expect(await calls[3].json()).toEqual({current_password:credentials.password,password:newPassword,code_challenge:null,code_challenge_method:null});
  expect(calls[3].headers.get("authorization")).toBe("Bearer synthetic-token");
  expect(new URL(calls[4].url).searchParams.get("scope")).toBe("local");
  expect(response.headers.has("set-cookie")).toBe(false);
  expect(await response.json()).toEqual({changed:true});
});

it("round trips a direct sign-in cookie through logout without touching other devices",async()=>{
  const calls=setup();
  const login=await dreamTeamLogin(new Request(origin+"/api/auth/login",{method:"POST",headers,body:JSON.stringify(credentials)}));
  expect(login.status).toBe(200);
  const cookie=login.cookies.getAll().map(c=>c.name+"="+c.value).join("; ");
  const result=await logout(new NextRequest(origin+"/api/auth/logout",{method:"POST",headers:{...headers,cookie}}));
  const last=calls.at(-1)!;
  expect(last.url).toBe(CANONICAL_ORIGIN+"/auth/v1/logout?scope=local");
  expect(last.headers.get("authorization")).toBe("Bearer synthetic-token");
  expect(result.headers.get("location")).not.toContain("localOnly");
  expect(result.cookies.getAll().every(c=>c.maxAge===0)).toBe(true);
});
