import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  query: "", getUser: vi.fn(), details: vi.fn(), approve: vi.fn(), deny: vi.fn(), replace: vi.fn(),
  states: [] as unknown[], refs: [] as { current: unknown }[],
  stateIndex: 0, refIndex: 0, effects: [] as (() => void | (() => void))[],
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
  useEffect: (effect: () => void | (() => void)) => { mocks.effects.push(effect); },
}));
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(mocks.query) }));
vi.mock("@/lib/supabase/browser", () => ({ createBrowserSupabaseClient: () => ({ auth: {
  getUser: mocks.getUser, oauth: { getAuthorizationDetails: mocks.details, approveAuthorization: mocks.approve, denyAuthorization: mocks.deny },
} }) }));
vi.mock("./login-form", () => ({ LoginForm: (props: { authorizationId?: string; dreamTeamAccess?: boolean }) =>
  <form data-login="existing" data-authorization={props.authorizationId} data-dream-team={props.dreamTeamAccess} />,
}));

let LoginAccess: typeof import("./oauth-consent-panel")["LoginAccess"];
let OAuthConsentPanel: typeof import("./oauth-consent-panel")["OAuthConsentPanel"];

const id = "f54b6a70-920d-4cec-8b36-7117b455c801";
const userId = "2605a82a-c424-476c-8152-c8c1a4b5f253";
const callback = "https://chatgpt.com/connector/oauth/synthetic-callback";
const details = { authorization_id: id, redirect_uri: callback,
  client: { id: "37daa61f-0ca8-4f43-b12b-f45e8f437a08", name: "TORO de prueba" },
  user: { id: userId, email: "synthetic@example.invalid" }, scope: "openid email",
};

const binding = { clientId: details.client.id, redirectUri: callback, issuer: "https://synthetic.supabase.invalid/auth/v1" };

beforeEach(async () => {
  vi.resetAllMocks();
  vi.resetModules();
  ({ LoginAccess, OAuthConsentPanel } = await import("./oauth-consent-panel"));
  mocks.query = ""; mocks.states = []; mocks.refs = []; mocks.effects = [];
  mocks.stateIndex = 0; mocks.refIndex = 0;
  mocks.getUser.mockResolvedValue({ data: { user: { id: userId } }, error: null });
  mocks.details.mockResolvedValue({ data: details, error: null });
  mocks.approve.mockResolvedValue({ data: { redirect_url: `${callback}?code=synthetic-code&state=opaque` }, error: null });
  mocks.deny.mockResolvedValue({ data: { redirect_url: `${callback}?error=access_denied&state=opaque` }, error: null });
  vi.stubGlobal("window", { location: { replace: mocks.replace } });
});
afterEach(() => { vi.unstubAllGlobals(); });

function panel(configuredBinding: typeof binding | null = binding) {
  mocks.stateIndex = 0; mocks.refIndex = 0; mocks.effects = [];
  return OAuthConsentPanel({ authorizationId: id, dreamTeamAccess: true, binding: configuredBinding });
}
async function load(status: string) {
  panel();
  const cleanup = mocks.effects[0]();
  await vi.waitFor(() => expect(mocks.states[0]).toMatchObject({ status }));
  return cleanup;
}
function buttons(node: ReactNode): ReactElement<{ children?: ReactNode; onClick: () => Promise<void>; disabled?: boolean }>[] {
  return Children.toArray(node).flatMap(child => {
    if (!isValidElement<{ children?: ReactNode }>(child)) return [];
    return child.type === "button" ? [child as ReactElement<{ children?: ReactNode; onClick: () => Promise<void>; disabled?: boolean }>]
      : buttons(child.props.children);
  });
}

describe("login route consent view", () => {
  it("keeps an unconfigured connection closed before authentication or authorization reads", async () => {
    mocks.query = `authorization_id=${id}`;
    const html = renderToStaticMarkup(LoginAccess({ dreamTeamAccess: true, binding: null }));
    expect(html).toContain("configuración");
    expect(mocks.getUser).not.toHaveBeenCalled();
    expect(mocks.details).not.toHaveBeenCalled();
  });

  it("keeps the normal login without reading OAuth when authorization_id is absent", () => {
    expect(renderToStaticMarkup(LoginAccess({ dreamTeamAccess: true }))).toContain('data-login="existing"');
    expect(mocks.getUser).not.toHaveBeenCalled();
  });

  it.each(["authorization_id=../user", `authorization_id=${id}&authorization_id=${id}`, "authorization_id="])(
    "does not start authorization for malformed or ambiguous query %s", query => {
      mocks.query = query;
      const html = renderToStaticMarkup(LoginAccess({ dreamTeamAccess: true }));
      expect(html).toContain("solicitud");
      expect(html).not.toContain('data-login="existing"');
      expect(mocks.getUser).not.toHaveBeenCalled();
    },
  );

  it("uses the existing login with the authorization identifier when there is no session", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: null }, error: { name: "AuthSessionMissingError" } });
    await load("login");
    const html = renderToStaticMarkup(panel());
    expect(html).toContain(`data-authorization="${id}"`);
    expect(html).toContain('data-dream-team="true"');
    expect(mocks.details).not.toHaveBeenCalled();
  });

  it("shows the provider client, account and requested identity permissions before any decision", async () => {
    await load("ready");
    const html = renderToStaticMarkup(panel());
    expect(html).toContain("TORO de prueba");
    expect(html).toContain("synthetic@example.invalid");
    expect(html).toContain("Identificar tu cuenta");
    expect(html).toContain("Consultar tu correo");
    expect(html).toContain("Autorizar conexión");
    expect(html).toContain("Rechazar");
    expect(mocks.approve).not.toHaveBeenCalled();
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("accepts only one explicit approval while pending and navigates only after provider verification", async () => {
    await load("ready");
    let finish!: (result: unknown) => void;
    mocks.approve.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
    const approve = buttons(panel()).find(button => button.props.children === "Autorizar conexión")!;
    const first = approve.props.onClick();
    const second = approve.props.onClick();
    await vi.waitFor(() => expect(mocks.approve).toHaveBeenCalledOnce());
    expect(buttons(panel()).every(button => button.props.disabled)).toBe(true);
    expect(mocks.replace).not.toHaveBeenCalled();
    finish({ data: { redirect_url: `${callback}?code=synthetic-code&state=opaque` }, error: null });
    await Promise.all([first, second]);
    await approve.props.onClick();
    expect(mocks.approve).toHaveBeenCalledOnce();
    expect(mocks.replace).toHaveBeenCalledExactlyOnceWith(`${callback}?code=synthetic-code&state=opaque`);
  });

  it("reuses a StrictMode effect's pending read and redirects only once after prior consent", async () => {
    mocks.details.mockResolvedValue({ data: { redirect_url: `${callback}?code=synthetic-code&state=opaque` }, error: null });
    panel();
    const effect = mocks.effects[0];
    const cleanup = effect();
    if (typeof cleanup === "function") cleanup();
    effect();
    await vi.waitFor(() => expect(mocks.replace).toHaveBeenCalledOnce());
    effect();
    await Promise.resolve();
    expect(mocks.details).toHaveBeenCalledExactlyOnceWith(id);
    expect(mocks.approve).not.toHaveBeenCalled();
    expect(mocks.deny).not.toHaveBeenCalled();
    expect(mocks.states[0]).toEqual({ status: "redirecting" });
    expect(JSON.stringify(mocks.states)).not.toContain("synthetic-code");
    expect(mocks.replace).toHaveBeenCalledExactlyOnceWith(`${callback}?code=synthetic-code&state=opaque`);
  });

  it("does not consume the same authorization again after a real remount", async () => {
    let finish!: (result: unknown) => void;
    mocks.details.mockImplementation(() => new Promise(resolve => { finish = resolve; }));
    panel();
    const cleanup = mocks.effects[0]();
    await vi.waitFor(() => expect(mocks.details).toHaveBeenCalledOnce());
    if (typeof cleanup === "function") cleanup();
    mocks.states = []; mocks.refs = [];
    await load("already_started");
    expect(mocks.details).toHaveBeenCalledOnce();
    finish({ data: { redirect_url: `${callback}?code=do-not-reuse&state=opaque` }, error: null });
    await Promise.resolve(); await Promise.resolve();
    expect(mocks.replace).not.toHaveBeenCalled();
    expect(JSON.stringify(mocks.states)).not.toContain("do-not-reuse");
  });

  it("shows a sanitized recovery if auto-navigation fails without consuming or navigating twice", async () => {
    mocks.details.mockResolvedValue({ data: { redirect_url: `${callback}?code=do-not-display&state=opaque` }, error: null });
    mocks.replace.mockImplementation(() => { throw new Error(`${callback}?code=do-not-display`); });
    panel();
    const effect = mocks.effects[0];
    effect();
    await vi.waitFor(() => expect(mocks.states[0]).toEqual({ status: "unavailable" }));
    effect();
    await Promise.resolve();
    expect(mocks.details).toHaveBeenCalledExactlyOnceWith(id);
    expect(mocks.replace).toHaveBeenCalledOnce();
    expect(mocks.approve).not.toHaveBeenCalled();
    expect(mocks.deny).not.toHaveBeenCalled();
    const html = renderToStaticMarkup(panel());
    expect(html).toContain("No pudimos verificar");
    expect(html).not.toContain("do-not-display");
    expect(html).not.toContain(callback);
  });

  it("does not re-approve an ambiguous failed decision through an old callback", async () => {
    await load("ready");
    mocks.approve.mockRejectedValue(new Error("private transport detail"));
    const approve = buttons(panel()).find(button => button.props.children === "Autorizar conexión")!;
    await approve.props.onClick();
    await approve.props.onClick();
    expect(mocks.approve).toHaveBeenCalledOnce();
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("does not navigate or update a component unmounted during approval", async () => {
    const cleanup = await load("ready");
    let finish!: (result: unknown) => void;
    mocks.approve.mockImplementation(() => new Promise(resolve => { finish = resolve; }));
    const approve = buttons(panel()).find(button => button.props.children === "Autorizar conexión")!;
    const pending = approve.props.onClick();
    await vi.waitFor(() => expect(mocks.approve).toHaveBeenCalledOnce());
    if (typeof cleanup === "function") cleanup();
    const previous = [...mocks.states];
    finish({ data: { redirect_url: `${callback}?code=do-not-navigate&state=opaque` }, error: null });
    await pending;
    expect(mocks.replace).not.toHaveBeenCalled();
    expect(mocks.states).toEqual(previous);
  });

  it("sends an explicit rejection and never calls approval", async () => {
    await load("ready");
    const reject = buttons(panel()).find(button => button.props.children === "Rechazar")!;
    await reject.props.onClick();
    expect(mocks.deny).toHaveBeenCalledExactlyOnceWith(id, { skipBrowserRedirect: true });
    expect(mocks.approve).not.toHaveBeenCalled();
    expect(mocks.replace).toHaveBeenCalledExactlyOnceWith(`${callback}?error=access_denied&state=opaque`);
  });

  it("offers recovery without a consent button for an expired request", async () => {
    mocks.details.mockResolvedValue({ data: null, error: { code: "oauth_authorization_not_found" } });
    await load("expired");
    const html = renderToStaticMarkup(panel());
    expect(html).toContain("venció");
    expect(html).not.toContain("Autorizar conexión");
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("hides an unverified return URL and its authorization code", async () => {
    mocks.details.mockResolvedValue({ data: { redirect_url: `${callback}?code=do-not-display` }, error: null });
    await load("callback_unverified");
    const html = renderToStaticMarkup(panel());
    expect(html).not.toContain("do-not-display");
    expect(html).not.toContain(callback);
    expect(mocks.replace).not.toHaveBeenCalled();
  });
});
