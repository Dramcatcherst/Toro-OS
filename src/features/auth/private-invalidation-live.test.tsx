import { afterEach, beforeEach, expect, it, vi } from "vitest";
const hooks=vi.hoisted(()=>({effect:vi.fn(),setPhase:vi.fn()}));
vi.mock("react",async importOriginal=>({...await importOriginal<typeof import("react")>(),useEffect:hooks.effect,useState:()=>["pending",hooks.setPhase]}));
vi.mock("react-dom",async importOriginal=>({...await importOriginal<typeof import("react-dom")>(),flushSync:(fn:()=>void)=>fn()}));
import {PRIVATE_VIEW_INVALIDATION_KEY,PRIVATE_VIEW_LOCAL_INVALIDATION_EVENT,PrivateViewGuard} from "./private-view-guard";
let cleanup:()=>void,win:EventTarget & {location:{reload:ReturnType<typeof vi.fn>;replace:ReturnType<typeof vi.fn>};localStorage:{getItem:ReturnType<typeof vi.fn>};performance:{timeOrigin:number}};
function signal(value:string,key=PRIVATE_VIEW_INVALIDATION_KEY) {
 const event=new Event("storage");Object.defineProperties(event,{key:{value:key},newValue:{value}});win.dispatchEvent(event);
}
beforeEach(()=>{
 vi.clearAllMocks();vi.spyOn(Date,"now").mockReturnValue(1000);
 win=Object.assign(new EventTarget(),{location:{reload:vi.fn(),replace:vi.fn()},localStorage:{getItem:vi.fn().mockReturnValue(null)},performance:{timeOrigin:900}});
 vi.stubGlobal("window",win);
 hooks.effect.mockImplementation((fn:()=>()=>void)=>{cleanup=fn()});
});
afterEach(()=>{cleanup?.();vi.restoreAllMocks();vi.unstubAllGlobals()});
function mount(){PrivateViewGuard({children:"synthetic private content"})}
it.each(["context:1001:abc","context:bad:abc","context:999:"])("malformed/future live event %s does not reload private data",value=>{
 mount();signal(value);expect(hooks.setPhase).toHaveBeenCalledWith("invalidated");
 expect(win.location.reload).not.toHaveBeenCalled();expect(win.location.replace).toHaveBeenCalledWith("/login?next=/my-toro");
});
it("legitimate context invalidation discards before authorized reload",()=>{
 mount();signal("context:999:abc");expect(hooks.setPhase).toHaveBeenCalledWith("invalidated");
 expect(win.location.reload).toHaveBeenCalledOnce();expect(win.location.replace).not.toHaveBeenCalled();
});
it("logout always navigates to login; repeated live event cannot reload",()=>{
 mount();signal("logout:999:abc");signal("context:999:abc");expect(win.location.replace).toHaveBeenCalledOnce();expect(win.location.reload).not.toHaveBeenCalled();
});
it("unrelated storage is ignored and current document becomes ready",async()=>{
 mount();signal("context:999:abc","unrelated");await Promise.resolve();expect(hooks.setPhase).toHaveBeenCalledWith("ready");expect(win.location.reload).not.toHaveBeenCalled();
});
it("newer snapshot account context invalidates before ready",async()=>{
 win.localStorage.getItem.mockReturnValue("context:999:abc");mount();await Promise.resolve();expect(hooks.setPhase).not.toHaveBeenCalledWith("ready");expect(win.location.reload).toHaveBeenCalledOnce();
});
it("older snapshot cannot authorize reload",async()=>{
 win.localStorage.getItem.mockReturnValue("context:899:abc");mount();await Promise.resolve();expect(hooks.setPhase).toHaveBeenCalledWith("ready");expect(win.location.reload).not.toHaveBeenCalled();
});
it("local context change discards and prevents pending reveal",async()=>{
 mount();win.dispatchEvent(new Event(PRIVATE_VIEW_LOCAL_INVALIDATION_EVENT));await Promise.resolve();
 expect(hooks.setPhase).toHaveBeenCalledWith("invalidated");expect(hooks.setPhase).not.toHaveBeenCalledWith("ready");expect(win.location.reload).not.toHaveBeenCalled();
});
