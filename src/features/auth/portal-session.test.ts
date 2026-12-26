import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { portalSessionAllowed } from "./portal-session";

describe("existing DreamTeam session policy", () => {
  it("checks the authenticated session RPC with nullable metadata rather than spoofing an upstream fingerprint", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: { allowed: true, sessionId: "synthetic-session" }, error: null });
    expect(await portalSessionAllowed({ rpc } as unknown as SupabaseClient)).toBe(true);
    expect(rpc).toHaveBeenCalledWith("enforce_user_session", { p_user_agent_hash: null, p_network_hash: null });
  });
  it.each(["revoked", "absolute_timeout", "inactivity_timeout", "missing_session"])("rejects %s", async reason => {
    const rpc = vi.fn().mockResolvedValue({ data: { allowed: false, reason }, error: null });
    expect(await portalSessionAllowed({ rpc } as unknown as SupabaseClient)).toBe(false);
  });
  it.each([null, {}, { allowed: "true" }, { allowed: 1 }])("does not upgrade an ambiguous response %j", async data => {
    expect(await portalSessionAllowed({ rpc: async () => ({ data, error: null }) } as unknown as SupabaseClient)).toBe(false);
  });
  it("fails closed on an RPC error even when supplied allowed=true", async () => {
    expect(await portalSessionAllowed({ rpc: async () => ({ data: { allowed: true }, error: { message: "private diagnostic" } }) } as unknown as SupabaseClient)).toBe(false);
  });
  it("fails closed on transport exceptions", async () => {
    expect(await portalSessionAllowed({ rpc: async () => { throw new Error("private transport"); } } as unknown as SupabaseClient)).toBe(false);
  });
});

it("cancels a stalled policy check, denies access and allows a fresh check", async () => {
  vi.useFakeTimers();
  try {
    const diagnose = vi.fn();
    const abortSignal = vi.fn<(signal: AbortSignal) => Promise<never>>(() => new Promise(() => {}));
    const rpc = vi.fn().mockReturnValueOnce({ abortSignal })
      .mockResolvedValueOnce({ data: { allowed: true }, error: null });
    const client = { rpc } as unknown as SupabaseClient;
    const check = portalSessionAllowed(client, diagnose);
    await vi.advanceTimersByTimeAsync(8000);
    expect(abortSignal).toHaveBeenCalledOnce();
    expect(abortSignal.mock.calls[0][0].aborted).toBe(true);
    expect(await check).toBe(false);
    expect(diagnose).toHaveBeenCalledWith("session_transport");
    expect(await portalSessionAllowed(client)).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  } finally {
    vi.useRealTimers();
  }
});
