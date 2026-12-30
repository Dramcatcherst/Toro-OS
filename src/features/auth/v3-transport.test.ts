import { describe, it, expect, vi } from "vitest";
import { verifyV3Transport,V3_ORIGIN } from "./v3-transport";
describe("Gate TORO V3",()=>{
 const token="aaa.bbb.ccc";
 const f=(status:number,state:string)=>vi.fn(async()=>Response.json({state},{status}));
 it("accepts only reviewed edge reply",async()=>{const t=f(200,"verified");expect(await verifyV3Transport(V3_ORIGIN,"public",token,t)).toBe("verified");expect(t).toHaveBeenCalledTimes(1);});
 it("denies remote origins and malformed token before transport",async()=>{const t=f(200,"verified");expect(await verifyV3Transport("https://other.invalid","public",token,t)).toBe("denied");expect(await verifyV3Transport(V3_ORIGIN,"public","bad",t)).toBe("denied");expect(t).not.toHaveBeenCalled();});
 it("retains MFA requirement and rejects false success",async()=>{expect(await verifyV3Transport(V3_ORIGIN,"public",token,f(403,"second_factor_required"))).toBe("second_factor_required");expect(await verifyV3Transport(V3_ORIGIN,"public",token,f(403,"verified"))).toBe("denied");expect(await verifyV3Transport(V3_ORIGIN,"public",token,f(200,"denied"))).toBe("denied");});
 it("fails closed on unavailable transport",async()=>{expect(await verifyV3Transport(V3_ORIGIN,"public",token,async()=>{throw new Error("network")})).toBe("unavailable");});
});
