import React from "react";
import {it,vi,expect} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
import {V18Shell} from "./v18-shell";
import {Reception} from "./reception";
vi.mock("@/features/auth/private-view-guard",()=>({notifyPrivateViews:()=>{},PrivateViewGuard:({children}:any)=>children}));
vi.mock("@/features/context/resolver",()=>({resolveToroContext:()=>({orgId:"595801ce-2895-4d91-81ae-e8d1d5cc8593",allowedDataScopes:["work_org"]})}));
vi.mock("@/features/attention/owner-attention",()=>({canViewOwnerAttention:()=>true}));
vi.mock("@/lib/server/public-demo",()=>({internalCapabilityEnabled:()=>true}));
vi.mock("@/lib/supabase/server",()=>({createServerSupabaseClient:()=>({rpc:(_:unknown,{k}:any)=>({data:k==="kross_coverage"?" *Previsión de recepción*\nHoy · 1 llegadas, 4 continúan, 7 salidas (corte 26/12 05:31 CR)\nMañana · 1 llegadas, 1 continúan, 4 salidas (corte 26/12 05:31 CR)\nPasado mañana · 1 llegadas, 2 continúan, 0 salidas (corte 26/12 05:31 CR)\nNo confirma disponibilidad ni presencia.".trim():null})})}));
it("renders the blue dashboard with nine destinations and dated counts",async()=>{
 vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-26T11:39Z"));
 const html=renderToStaticMarkup(<V18Shell current="home" title="Hoy" subtitle="sábado, 26 de diciembre">{await Reception({dashboard:true})}</V18Shell>);
 expect(html.match(/<a href=/g)?.length).toBeGreaterThanOrEqual(9);
 expect(html).toContain("05:31");
 vi.useRealTimers();
});
