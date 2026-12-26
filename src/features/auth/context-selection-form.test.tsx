import type { FormEvent } from "react";
import type { ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  fetch: vi.fn(), replace: vi.fn(), notify: vi.fn(),
  states: [] as unknown[], stateIndex: 0,
  refs: [] as { current: unknown }[], refIndex: 0,
}));
vi.mock("react", async () => ({
  ...await vi.importActual<typeof import("react")>("react"),
  useState: (initial: unknown) => {
    const index = mocks.stateIndex++;
    if (index >= mocks.states.length) mocks.states[index] = initial;
    return [mocks.states[index], (value: unknown) => { mocks.states[index] = value; }];
  },
  useRef: (initial: unknown) => {
    const index = mocks.refIndex++;
    return mocks.refs[index] ?? (mocks.refs[index] = { current: initial });
  },
}));
vi.mock("./private-view-guard", () => ({ notifyPrivateContextChange: mocks.notify }));

import { ContextSelectionForm } from "./context-selection-form";

const ORG = "00000000-0000-4000-8000-0000000000aa";
const selection = { intent: "select" as const, returnView: "people" as const,
  children: <><button type="submit" name="organizationId" value={ORG}>Contexto A</button>
    <button type="submit" name="organizationId" value="00000000-0000-4000-8000-0000000000bb">Contexto B</button></> };

beforeEach(() => {
  vi.resetAllMocks(); mocks.states = []; mocks.refs = []; mocks.stateIndex = 0; mocks.refIndex = 0;
  vi.stubGlobal("fetch", mocks.fetch);
  vi.stubGlobal("window", { location: { replace: mocks.replace } });
  // The browser supplies successful form controls and the clicked submitter.
  // Preserve the real native event/handler boundary without requiring a DOM in Node.
  vi.stubGlobal("FormData", class {
    constructor(_form: unknown, submitter: { value: string }) {
      this.get = (name: string) => name === "organizationId" ? submitter.value : null;
    }
    get: (name: string) => string | null;
  });
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

function renderForm(props: ComponentProps<typeof ContextSelectionForm> = selection) {
  mocks.stateIndex = 0; mocks.refIndex = 0;
  return ContextSelectionForm(props);
}
function event(value = ORG) {
  return { preventDefault: vi.fn(), currentTarget: {}, nativeEvent: { submitter: { value } } } as unknown as FormEvent<HTMLFormElement>;
}
async function submit() {
  const form = renderForm();
  const submission = event();
  await form.props.onSubmit?.(submission);
  return submission;
}
function notApplied() {
  expect(mocks.notify).not.toHaveBeenCalled();
  expect(mocks.replace).not.toHaveBeenCalled();
}

it("keeps a native POST with the clicked organization and finite return when JavaScript is unavailable", () => {
  const html = renderToStaticMarkup(renderForm());
  expect(html).toContain('method="post"');
  expect(html).toContain('action="/api/brain/context/selection"');
  expect(html).toContain('name="intent" value="select"');
  expect(html).toContain('name="returnView" value="people"');
  expect(html).toMatch(new RegExp(`<button(?=[^>]*name="organizationId")(?=[^>]*value="${ORG}")`));
});

it("notifies only after a verified acknowledgement and before full document navigation", async () => {
  mocks.fetch.mockResolvedValue(Response.json({ state: "selected", destination: "/portal?view=people" }));
  const submission = await submit();
  expect(submission.preventDefault).toHaveBeenCalledOnce();
  expect(mocks.fetch).toHaveBeenCalledExactlyOnceWith("/api/brain/context/selection", {
    method: "POST", credentials: "same-origin", redirect: "error",
    headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
    signal: expect.any(AbortSignal),
    body: `intent=select&organizationId=${ORG}&returnView=people`,
  });
  expect(mocks.notify).toHaveBeenCalledOnce();
  expect(mocks.replace).toHaveBeenCalledExactlyOnceWith("/portal?view=people");
  expect(mocks.notify.mock.invocationCallOrder[0]).toBeLessThan(mocks.replace.mock.invocationCallOrder[0]);
});

it("confirms a clear with the same protocol and navigates only to the finite choice page", async () => {
  mocks.fetch.mockResolvedValue(Response.json({ state: "cleared", destination: "/my-toro?returnView=people" }));
  await renderForm({ ...selection, intent: "clear" }).props.onSubmit(event());
  expect(mocks.fetch.mock.calls[0][1].body).toBe("intent=clear&returnView=people");
  expect(mocks.notify).toHaveBeenCalledOnce();
  expect(mocks.replace).toHaveBeenCalledExactlyOnceWith("/my-toro?returnView=people");
});

it("does not notify or navigate after a denied selection and offers a local review", async () => {
  mocks.fetch.mockResolvedValue(Response.json({ state: "context_selection_unavailable" }, { status: 403 }));
  await submit();
  notApplied();
  const html = renderToStaticMarkup(renderForm());
  expect(html).toContain('role="alert"');
  expect(html).toContain('href="/my-toro?context=review&amp;returnView=people#mi-cuenta"');
  expect(html).toContain('disabled=""');
  await renderForm().props.onSubmit(event());
  expect(mocks.fetch).toHaveBeenCalledOnce();
});

it.each([
  { state: "selected", destination: "https://outside.invalid" },
  { state: "selected", destination: "/portal?view=people&view=money" },
  { state: "selected", destination: "/portal?view=people#private" },
  { state: "selected", destination: "/portal?view=unknown" },
  { state: "cleared", destination: "/my-toro" },
  { state: "selected", destination: "/portal", organizationId: ORG },
])("rejects an unverified or nonfinite acknowledgement %j", async body => {
  mocks.fetch.mockResolvedValue(Response.json(body));
  await submit();
  notApplied();
  expect(renderToStaticMarkup(renderForm())).toContain('role="alert"');
});

it.each(["malformed JSON", "transport failure"])("does not replay an uncertain POST after %s", async reason => {
  if (reason === "transport failure") mocks.fetch.mockRejectedValue(new Error("synthetic transport failure"));
  else mocks.fetch.mockResolvedValue(new Response("malformed", { status: 200, headers: { "content-type": "application/json" } }));
  await submit();
  notApplied();
  expect(mocks.fetch).toHaveBeenCalledOnce();
  expect(renderToStaticMarkup(renderForm())).toContain("Revisar contexto");
});

it("admits one choice while pending and locks the whole choice group", async () => {
  let complete!: (response: Response) => void;
  mocks.fetch.mockImplementation(() => new Promise<Response>(resolve => { complete = resolve; }));
  const form = renderForm();
  const first = form.props.onSubmit?.(event());
  const second = form.props.onSubmit?.(event("00000000-0000-4000-8000-0000000000bb"));
  await Promise.resolve();
  expect(mocks.fetch).toHaveBeenCalledOnce();
  expect(renderToStaticMarkup(renderForm())).toContain('disabled=""');
  complete(Response.json({ state: "selected", destination: "/portal" }));
  await Promise.all([first, second]);
  expect(mocks.notify).toHaveBeenCalledOnce();
});

it("cancels a stalled attempt at the client budget and requires review instead of retrying", async () => {
  vi.useFakeTimers();
  let signal: AbortSignal | undefined;
  mocks.fetch.mockImplementation((_url, options) => {
    signal = options.signal;
    return new Promise<Response>(() => {});
  });
  const pending = submit();
  await vi.advanceTimersByTimeAsync(15_001);
  await pending;
  expect(signal?.aborted).toBe(true);
  expect(mocks.fetch).toHaveBeenCalledOnce();
  notApplied();
  expect(renderToStaticMarkup(renderForm())).toContain('role="alert"');
});

it("returns only to the requested V18 page after same-origin verified acknowledgement", async () => {
  const path="/portal-v18/projects";
  mocks.fetch.mockResolvedValue(Response.json({state:"selected",destination:path}));
  const form=renderForm({...selection,returnView:null,returnV18:path});
  const html=renderToStaticMarkup(form);
  expect(html).toContain('name="returnV18" value="/portal-v18/projects"');
  await form.props.onSubmit(event());
  expect(new URLSearchParams(mocks.fetch.mock.calls[0][1].body).get("returnV18")).toBe(path);
  expect(mocks.replace).toHaveBeenCalledExactlyOnceWith(path);
  expect(mocks.notify).toHaveBeenCalledOnce();
});
it.each(["/portal-v18/mi-horario","/my-toro","https://other.invalid","/portal-v18/projects?org=foreign"])(
  "rejects mismatched V18 acknowledgement %s", async destination=>{
    mocks.fetch.mockResolvedValue(Response.json({state:"selected",destination}));
    await renderForm({...selection,returnView:null,returnV18:"/portal-v18/projects"}).props.onSubmit(event());
    notApplied();
  }
);
