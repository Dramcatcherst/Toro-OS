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

describe("retired login", () => {
  it("does not forward credentials", async () => {
    await submit(true);
    expect(mocks.fetch).not.toHaveBeenCalled();
    expect(mocks.signIn).not.toHaveBeenCalled();
    expect(mocks.documentReplace).not.toHaveBeenCalled();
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
