import {expect,it,vi} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {Reception} from './reception';
const h=vi.hoisted(()=>({ctx:{orgId:"other",allowedDataScopes:["work_org"]},rpc:vi.fn(),owner:false}));
vi.mock("@/features/context/resolver",()=>({resolveToroContext:()=>h.ctx}));
vi.mock("@/features/attention/owner-attention",()=>({canViewOwnerAttention:()=>h.owner}));
vi.mock("@/lib/server/public-demo",()=>({internalCapabilityEnabled:()=>true}));
vi.mock("@/lib/supabase/server",()=>({createServerSupabaseClient:()=>({rpc:h.rpc})}));
it("isolates owner, organization, scopes and escapes holder output",async()=>{
 expect(await Reception()).toBeNull();
 h.owner=true;expect(await Reception()).toBeNull();
 h.ctx.orgId="595801ce-2895-4d91-81ae-e8d1d5cc8593";
 h.owner=false;expect(await Reception()).toBeNull();
 h.owner=true;h.ctx.allowedDataScopes=[];expect(await Reception()).toBeNull();
 expect(h.rpc).not.toHaveBeenCalled();
 h.ctx.allowedDataScopes=["work_org"];
 vi.useFakeTimers();vi.setSystemTime(new Date('2026-12-26T10:10Z'));
 try {
 h.rpc.mockResolvedValueOnce({error:true}).mockResolvedValueOnce({data:"*TITULARES · 26/12/2026*\nAsignaciones · 1 · 2 pax\n#2 · <script>\nKross · 26/12 04:00 CR · presencia sin confirmar"});
 const html=renderToStaticMarkup(await Reception());
 expect(html).toContain('&lt;script&gt;');expect(html).toContain('pendiente');
 expect(h.rpc.mock.calls.map(c=>c[1].k)).toEqual(['kross_coverage','names','names','names']);
 expect(h.rpc.mock.calls.map(c=>c[1].daycr)).toEqual(["2026-12-26","2026-12-26","2026-12-27","2026-12-28"]);
 }finally{vi.useRealTimers()}
});

import {sameCutDepartures} from "./coverage";
it("counts rooms separately and refuses mixed snapshots or incomplete dates",()=>{
 const rows="header\ncount\n#1 · A · 2 pax · 25/12 → 26/12\n#2 · A · 2 pax · 25/12 → 26/12\nKross · 26/12 05:31 CR · presencia sin confirmar";
 expect(sameCutDepartures(rows,"2026-12-26","26/12 05:31")).toBe(2);
 expect(sameCutDepartures(rows,"2026-12-27","26/12 05:31")).toBe(0);
 expect(sameCutDepartures(rows,"2026-12-26","26/12 04:32")).toBeNull();
 expect(sameCutDepartures(rows.replace("→",""),"2026-12-26","26/12 05:31")).toBeNull();
});
