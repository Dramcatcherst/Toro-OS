import { describe,expect,it,vi } from "vitest";
import { dreamTeamLogin } from "./dreamteam-login";
describe("retired legacy adapter",()=>{it("always rejects without outbound traffic or cookies",async()=>{const transport=vi.fn();vi.stubGlobal("fetch",transport);try { const r=await dreamTeamLogin();expect(r.status).toBe(410);expect(r.headers.has("set-cookie")).toBe(false);expect(transport).not.toHaveBeenCalled(); }finally{vi.unstubAllGlobals();}});});
