import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const state = vi.hoisted(() => ({ value: undefined as unknown, effect: undefined as undefined | (() => void | (() => void)) }));
vi.mock("react", async () => ({
  ...await vi.importActual<typeof import("react")>("react"),
  useState: (initial: unknown) => {
    if (state.value === undefined) state.value = initial;
    return [state.value, (value: unknown) => { state.value = value; }];
  },
  useEffect: (effect: () => void | (() => void)) => { state.effect = effect; },
}));
import { PrivateViewGuard, PRIVATE_VIEW_INVALIDATION_KEY, PRIVATE_VIEW_LOCAL_INVALIDATION_EVENT, notifyPrivateContextChange } from "./private-view-guard";

let listeners: Map<string, (event: never) => void>;
let replace: ReturnType<typeof vi.fn>;
let reload: ReturnType<typeof vi.fn>;
let remove: ReturnType<typeof vi.fn>;
let stored: string | null;
beforeEach(() => {
  state.value = undefined; state.effect = undefined; stored = null;
  listeners = new Map(); replace = vi.fn(); reload = vi.fn(); remove = vi.fn();
  vi.stubGlobal("window", {
    location: { replace, reload }, performance: { timeOrigin: 1_000 },
    localStorage: { getItem: () => stored, setItem: (_key: string, value: string) => { stored = value; } },
    addEventListener: (name: string, listener: (event: never) => void) => listeners.set(name, listener),
    removeEventListener: remove,
  });
});
afterEach(() => vi.unstubAllGlobals());

function render() { return PrivateViewGuard({ children: <p>Private synthetic content</p> }); }
function mount() { const component = render(); const cleanup = state.effect?.(); return { component, cleanup }; }
function storage(value: string) { listeners.get("storage")?.({ key: PRIVATE_VIEW_INVALIDATION_KEY, newValue: value } as never); }

it("keeps the SSR private subtree hidden until document freshness can be checked", () => {
  const html = renderToStaticMarkup(render());
  expect(html).toContain("Private synthetic content");
  expect(html).toContain('style="display:none"');
  expect(html).not.toContain('hidden=""');
  expect(html).toContain("<noscript>");
});

it("reveals a fresh document without reloading for a signal older than its navigation", async () => {
  stored = "context:900:synthetic-nonce";
  mount();
  await Promise.resolve();
  expect(renderToStaticMarkup(render())).toContain('style="display:contents"');
  expect(reload).not.toHaveBeenCalled(); expect(replace).not.toHaveBeenCalled();
});

it("catches a signal published after navigation but before mounting, discards before reload, and does not loop on a fresh document", async () => {
  stored = "context:1100:synthetic-nonce";
  reload.mockImplementation(() => { expect(render()).toBeNull(); });
  const { cleanup } = mount();
  expect(renderToStaticMarkup(render())).toContain('style="display:none"');
  await Promise.resolve();
  expect(reload).toHaveBeenCalledOnce();
  storage(stored);
  expect(reload).toHaveBeenCalledOnce();
  if (typeof cleanup === "function") cleanup();
  state.value = undefined;
  Object.assign(window.performance, { timeOrigin: 1_200 });
  mount();
  await Promise.resolve();
  expect(renderToStaticMarkup(render())).toContain('style="display:contents"');
  expect(reload).toHaveBeenCalledOnce();
});

it("sends a logout that preceded mounting to the public login document", async () => {
  stored = "logout:1100:synthetic-nonce";
  replace.mockImplementation(() => { expect(render()).toBeNull(); });
  mount();
  await Promise.resolve();
  expect(replace).toHaveBeenCalledExactlyOnceWith("/login?next=/my-toro");
  expect(reload).not.toHaveBeenCalled();
});

it("coalesces a pending freshness microtask and repeated live events into one navigation", async () => {
  stored = "context:1100:synthetic-nonce";
  mount();
  storage(stored); storage(stored);
  await Promise.resolve();
  expect(render()).toBeNull();
  expect(reload).toHaveBeenCalledOnce();
});

it.each(["context:invalid:synthetic-nonce", `context:${Date.now() + 60_000}:synthetic-nonce`, "context:synthetic-nonce"])("does not turn anomalous or legacy snapshot metadata into a reload loop: %s", async value => {
  stored = value;
  mount();
  await Promise.resolve();
  expect(renderToStaticMarkup(render())).toContain('style="display:contents"');
  expect(reload).not.toHaveBeenCalled();
});

it("discards children before navigating on an existing legacy cross-tab invalidation", () => {
  mount(); replace.mockImplementation(() => { expect(render()).toBeNull(); });
  storage("synthetic-nonce");
  expect(replace).toHaveBeenCalledExactlyOnceWith("/login?next=/my-toro");
});

it("discards the previous context before reloading after another tab confirms a context change", () => {
  mount(); reload.mockImplementation(() => { expect(render()).toBeNull(); });
  storage("context:1100:synthetic-nonce");
  expect(reload).toHaveBeenCalledOnce(); expect(replace).not.toHaveBeenCalled();
});

it("publishes only the kind, time and nonce, and discards the initiating document without competing navigation", () => {
  const setItem = vi.fn();
  Object.assign(window, { localStorage: { getItem: () => null, setItem }, dispatchEvent: (event: Event) => { listeners.get(event.type)?.({} as never); return true; } });
  mount(); notifyPrivateContextChange();
  expect(setItem).toHaveBeenCalledWith(PRIVATE_VIEW_INVALIDATION_KEY, expect.stringMatching(/^context:[0-9]+:[a-z0-9-]+$/));
  expect(render()).toBeNull();
  expect(replace).not.toHaveBeenCalled(); expect(reload).not.toHaveBeenCalled();
});

it("still discards the initiating document if storage is disabled", () => {
  Object.assign(window, { localStorage: { getItem: () => { throw Error("denied"); }, setItem: () => { throw Error("denied"); } }, dispatchEvent: (event: Event) => { listeners.get(event.type)?.({} as never); return true; } });
  mount(); expect(() => notifyPrivateContextChange()).not.toThrow();
  expect(render()).toBeNull();
});

it("ignores unrelated storage traffic and nonpersisted page display", () => {
  mount(); listeners.get("storage")?.({ key: "unrelated", newValue: "x" } as never); listeners.get("pageshow")?.({ persisted: false } as never);
  expect(render()).not.toBeNull(); expect(replace).not.toHaveBeenCalled(); expect(reload).not.toHaveBeenCalled();
});

it("discards before the browser freezes a page and reloads a restored document", () => {
  const { cleanup } = mount(); listeners.get("pagehide")?.({ persisted: true } as never);
  expect(render()).toBeNull();
  listeners.get("pageshow")?.({ persisted: true } as never); expect(reload).toHaveBeenCalledOnce();
  if (typeof cleanup === "function") cleanup();
  expect(remove.mock.calls.map(call => call[0])).toEqual(["storage", PRIVATE_VIEW_LOCAL_INVALIDATION_EVENT, "pagehide", "pageshow"]);
});
