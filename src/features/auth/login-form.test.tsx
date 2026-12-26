import type { FormEvent } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  router: { replace: vi.fn(), refresh: vi.fn() },
  documentReplace: vi.fn(),
  search: vi.fn(),
  searchValues: null as string[] | null,
  fetch: vi.fn(),
  browser: vi.fn(),
  signIn: vi.fn(),
  states: [] as unknown[],
  setters: [] as ReturnType<typeof vi.fn>[],
  stateIndex: 0,
  refs: [] as { current: unknown }[],
  refIndex: 0,
}));

// Node has no React renderer or browser navigation. Keep the real form handler
// and safe-next policy, replacing only hooks and external side-effect boundaries.
vi.mock("react", async () => ({
  ...await vi.importActual<typeof import("react")>("react"),
  useState: (initialValue: unknown) => {
    const index = mocks.stateIndex++;
    if (index >= mocks.states.length) mocks.states[index] = initialValue;
    const setter = vi.fn((value: unknown) => {
      mocks.states[index] = typeof value === "function"
        ? (value as (previous: unknown) => unknown)(mocks.states[index])
        : value;
    });
    mocks.setters[index] = setter;
    return [mocks.states[index], setter];
  },
  useRef: (initialValue: unknown) => {
    const index = mocks.refIndex++;
    return mocks.refs[index] ?? (mocks.refs[index] = { current: initialValue });
  },
}));
vi.mock("next/navigation", () => ({
  useRouter: () => mocks.router,
  useSearchParams: () => ({ get: mocks.search, getAll: () => mocks.searchValues ?? [mocks.search()].filter(value => value != null) }),
}));
vi.mock("@/lib/supabase/browser", () => ({
  createBrowserSupabaseClient: mocks.browser,
}));

import { LoginForm } from "./login-form";

beforeEach(() => {
  vi.resetAllMocks();
  mocks.stateIndex = 0;
  mocks.refIndex = 0;
  mocks.refs = [];
  mocks.states = [" qa.operator ", "synthetic-password", null, false, false];
  mocks.setters = [];
  mocks.search.mockReturnValue("/portal");
  mocks.searchValues = null;
  mocks.browser.mockReturnValue({ auth: { signInWithPassword: mocks.signIn } });
  mocks.signIn.mockResolvedValue({ error: null });
  vi.stubGlobal("fetch", mocks.fetch);
  vi.stubGlobal("window", { location: { replace: mocks.documentReplace } });
});

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

async function submit(dreamTeamAccess = true, authorizationId?: string) {
  const form = LoginForm({ dreamTeamAccess, authorizationId });
  const preventDefault = vi.fn();
  await form.props.onSubmit({ preventDefault } as unknown as FormEvent<HTMLFormElement>);
  expect(preventDefault).toHaveBeenCalledOnce();
}

function noNavigation() {
  expect(mocks.documentReplace).not.toHaveBeenCalled();
  expect(mocks.router.replace).not.toHaveBeenCalled();
  expect(mocks.router.refresh).not.toHaveBeenCalled();
}

describe("DreamTeam login navigation", () => {
  it("uses the original fallback when a login URL supplies duplicate next values", async () => {
    mocks.searchValues = ["/portal?view=people", "https://outside.invalid"];
    mocks.fetch.mockResolvedValue(Response.json({ ok: true, nextPath: "/my-toro" }));
    await submit();
    expect(JSON.parse(mocks.fetch.mock.calls[0][1].body).nextPath).toBe("/my-toro");
    expect(mocks.documentReplace).toHaveBeenCalledExactlyOnceWith("/my-toro");
  });

  it("loads a fresh document after successful sign-in instead of reusing anonymous router state", async () => {
    mocks.fetch.mockResolvedValue(Response.json({ ok: true, nextPath: "/portal" }));

    await submit();

    expect(mocks.fetch).toHaveBeenCalledWith("/api/auth/login", {
      method: "POST", headers: { "Content-Type": "application/json" },
      signal: expect.any(AbortSignal),
      body: JSON.stringify({ identifier: "qa.operator", password: "synthetic-password", nextPath: "/portal" }),
    });
    expect(mocks.documentReplace).toHaveBeenCalledExactlyOnceWith("/portal");
    expect(mocks.router.replace).not.toHaveBeenCalled();
    expect(mocks.router.refresh).not.toHaveBeenCalled();
    expect(mocks.browser).not.toHaveBeenCalled();
    expect(mocks.setters[1]).toHaveBeenCalledWith("");
    expect(mocks.setters[1].mock.invocationCallOrder[0])
      .toBeLessThan(mocks.documentReplace.mock.invocationCallOrder[0]);
    expect(mocks.states[3]).toBe(false);
  });

  it("retains a safe local query and fragment when replacing the document", async () => {
    mocks.fetch.mockResolvedValue(Response.json({ ok: true, nextPath: "/portal?focus=people#team" }));

    await submit();

    expect(mocks.documentReplace).toHaveBeenCalledExactlyOnceWith("/portal?focus=people#team");
  });

  it.each(["https://outside.example/private", "//outside.example/private"])(
    "contains an external next destination (%s) at both request and navigation boundaries",
    async destination => {
      mocks.search.mockReturnValue(destination);
      mocks.fetch.mockResolvedValue(Response.json({ ok: true, nextPath: destination }));

      await submit();

      const request = mocks.fetch.mock.calls[0][1] as RequestInit;
      expect(JSON.parse(request.body as string).nextPath).toBe("/my-toro");
      expect(mocks.documentReplace).toHaveBeenCalledExactlyOnceWith("/my-toro");
      expect(mocks.router.replace).not.toHaveBeenCalled();
      expect(mocks.router.refresh).not.toHaveBeenCalled();
    },
  );

  it("does not navigate when the provider rejects the login", async () => {
    mocks.fetch.mockResolvedValue(Response.json({ error: "Acceso no verificado." }, { status: 403 }));

    await submit();

    noNavigation();
    expect(mocks.states[2]).toBe("Acceso no verificado.");
    expect(mocks.states[3]).toBe(false);
  });

  it("does not navigate on a successful HTTP response without verified sign-in", async () => {
    mocks.fetch.mockResolvedValue(Response.json({ ok: false, nextPath: "/portal" }));

    await submit();

    noNavigation();
    expect(mocks.states[2]).toEqual(expect.any(String));
  });

  it("does not navigate when the login request fails", async () => {
    mocks.fetch.mockRejectedValue(new Error("synthetic transport failure"));

    await submit();

    noNavigation();
    expect(mocks.states[2]).toEqual(expect.any(String));
    expect(mocks.states[3]).toBe(false);
  });

  it("does not navigate when the login response is malformed", async () => {
    mocks.fetch.mockResolvedValue(new Response("synthetic invalid JSON", { status: 200 }));

    await submit();

    noNavigation();
    expect(mocks.states[2]).toEqual(expect.any(String));
    expect(mocks.states[3]).toBe(false);
  });

  it("releases a stalled login and cancels the browser request after its budget", async () => {
    vi.useFakeTimers();
    let signal: AbortSignal | undefined;
    mocks.fetch.mockImplementation((_url, options) => {
      signal = options.signal;
      return new Promise((_resolve, reject) => options.signal?.addEventListener("abort", () => reject(new Error("synthetic timeout")), { once: true }));
    });
    let finished = false;
    const pending = submit().then(() => { finished = true; });
    await vi.advanceTimersByTimeAsync(15_001);
    expect(finished).toBe(true);
    expect(signal?.aborted).toBe(true);
    expect(mocks.states[3]).toBe(false);
    expect(mocks.states[2]).toEqual(expect.any(String));
    noNavigation();
    await pending;
  });

  it("admits one submission and locks the credential fields while that attempt is pending", async () => {
    let complete!: (value: Response) => void;
    mocks.fetch.mockImplementation(() => new Promise<Response>(resolve => { complete = resolve; }));
    const form = LoginForm({ dreamTeamAccess: true });
    const event = { preventDefault: vi.fn() } as unknown as FormEvent<HTMLFormElement>;
    const first = form.props.onSubmit(event);
    const second = form.props.onSubmit(event);
    await Promise.resolve();
    expect(mocks.fetch).toHaveBeenCalledOnce();
    mocks.stateIndex = 0; mocks.refIndex = 0;
    const html = renderToStaticMarkup(LoginForm({ dreamTeamAccess: true }));
    expect(html).toMatch(/<input[^>]+type="text"[^>]+disabled=""/);
    expect(html).toMatch(/<input[^>]+type="password"[^>]+disabled=""/);
    complete(Response.json({ ok: true, nextPath: "/portal" }));
    await Promise.all([first, second]);
    expect(mocks.documentReplace).toHaveBeenCalledOnce();
  });
});

describe("legacy login navigation", () => {
  it("preserves the existing Supabase sign-in and router navigation", async () => {
    await submit(false);

    expect(mocks.signIn).toHaveBeenCalledExactlyOnceWith({ email: "qa.operator", password: "synthetic-password" });
    expect(mocks.router.replace).toHaveBeenCalledExactlyOnceWith("/portal");
    expect(mocks.router.refresh).toHaveBeenCalledOnce();
    expect(mocks.documentReplace).not.toHaveBeenCalled();
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it("keeps failed legacy sign-in on the current document", async () => {
    mocks.signIn.mockResolvedValue({ error: new Error("synthetic invalid credentials") });

    await submit(false);

    noNavigation();
    expect(mocks.states[2]).toEqual(expect.any(String));
  });
});

describe("OAuth consent login continuation", () => {
  const authorizationId = "f54b6a70-920d-4cec-8b36-7117b455c801";
  const nextPath = `/login?authorization_id=${authorizationId}`;

  it("retains the verified authorization request across the DreamTeam login", async () => {
    mocks.search.mockReturnValue("https://outside.example/ignored");
    mocks.fetch.mockResolvedValue(Response.json({ ok: true, nextPath }));

    await submit(true, authorizationId);

    const request = mocks.fetch.mock.calls[0][1] as RequestInit;
    expect(JSON.parse(request.body as string).nextPath).toBe(nextPath);
    expect(mocks.documentReplace).toHaveBeenCalledExactlyOnceWith(nextPath);
  });

  it("reloads the local consent page after internal sign-in so a prior anonymous state cannot survive", async () => {
    await submit(false, authorizationId);

    expect(mocks.signIn).toHaveBeenCalledOnce();
    expect(mocks.documentReplace).toHaveBeenCalledExactlyOnceWith(nextPath);
    expect(mocks.router.replace).not.toHaveBeenCalled();
    expect(mocks.router.refresh).not.toHaveBeenCalled();
    expect(mocks.states[1]).toBe("");
  });

  it("never forwards a malformed authorization identifier into the login destination", async () => {
    await submit(false, "../../private?code=secret");

    expect(mocks.router.replace).toHaveBeenCalledExactlyOnceWith("/portal");
    expect(mocks.documentReplace).not.toHaveBeenCalled();
  });
});

describe("V18 public login continuation without a private browser environment flag", () => {
  it.each(["/portal-v18/projects", "/portal-v18/mi-horario?from=2026-12-25&to=2026-12-31"])(
    "preserves exact candidate destination %s through both client boundaries", async destination => {
      vi.stubEnv("TORO_PORTAL_V18_ENABLED", undefined);
      mocks.search.mockReturnValue(destination);
      mocks.fetch.mockResolvedValue(Response.json({ ok: true, nextPath: destination }));
      try {
        await submit();
        expect(JSON.parse(mocks.fetch.mock.calls[0][1].body).nextPath).toBe(destination);
        expect(mocks.documentReplace).toHaveBeenCalledExactlyOnceWith(destination);
      } finally { vi.unstubAllEnvs(); }
    },
  );
});

it("changes a password without navigating or keeping either password", async()=>{
  mocks.states.push(true,"replacement-for-test","replacement-for-test");
  mocks.fetch.mockResolvedValue(Response.json({changed:true}));
  await LoginForm({dreamTeamAccess:true,direct:true}).props.onSubmit({preventDefault:vi.fn()});
  expect(mocks.fetch.mock.calls[0][0]).toBe("/api/auth/password");
  expect(mocks.fetch.mock.calls[0][1].headers["x-toro-action"]).toBe("change-password");
  expect(mocks.states[1]).toBe("");
  expect(mocks.states.slice(5,8)).toEqual([false,"",""]);
  noNavigation();
});
it("checks confirmation locally",async()=>{
  mocks.states.push(true,"replacement-for-test","different");
  await LoginForm({dreamTeamAccess:true,direct:true}).props.onSubmit({preventDefault:vi.fn()});
  expect(mocks.fetch).not.toHaveBeenCalled();
  expect(mocks.states[2]).toMatch(/coinciden/);
});
it("offers password change only on the direct form",()=>{
  const html=renderToStaticMarkup(<LoginForm dreamTeamAccess direct/>);
  expect(html).toContain("Cambiar mi contraseña");
  expect(html).not.toMatch(/DreamTeam|dream-team-public/);
});
