import { Children, isValidElement, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import LoginPage from "@/app/login/page";
import { LoginAccess } from "./oauth-consent-panel";

const clientId = "37daa61f-0ca8-4f43-b12b-f45e8f437a08";
const redirectUri = "https://chatgpt.com/connector/oauth/synthetic-callback";

function accessProps(node: ReactNode): Record<string, unknown> | undefined {
  for (const child of Children.toArray(node)) {
    if (!isValidElement<{ children?: ReactNode }>(child)) continue;
    if (child.type === LoginAccess) return child.props;
    const match = accessProps(child.props.children);
    if (match) return match;
  }
}

beforeEach(() => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "portal");
  vi.stubEnv("TORO_MCP_OAUTH_CLIENT_ID", clientId);
  vi.stubEnv("TORO_MCP_OAUTH_REDIRECT_URI", redirectUri);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://synthetic.supabase.invalid");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "synthetic-public-key");
});
afterEach(() => vi.unstubAllEnvs());

describe("OAuth binding passed by the login server page", () => {
  it("passes only the registered client, callback and derived canonical issuer", () => {
    expect(accessProps(LoginPage())).toEqual({ dreamTeamAccess: true, binding: {
      clientId, redirectUri, issuer: "https://synthetic.supabase.invalid/auth/v1",
    } });
  });

  it.each([
    ["TORO_MCP_OAUTH_CLIENT_ID", ""],
    ["TORO_MCP_OAUTH_CLIENT_ID", "invented-client"],
    ["TORO_MCP_OAUTH_REDIRECT_URI", ""],
    ["TORO_MCP_OAUTH_REDIRECT_URI", "https://outside.invalid/callback"],
    ["TORO_MCP_OAUTH_REDIRECT_URI", `${redirectUri}?state=untrusted`],
    ["TORO_MCP_OAUTH_REDIRECT_URI", `${redirectUri}?`],
    ["TORO_MCP_OAUTH_REDIRECT_URI", `${redirectUri}#`],
    ["NEXT_PUBLIC_SUPABASE_URL", ""],
    ["NEXT_PUBLIC_SUPABASE_URL", "http://synthetic.supabase.invalid"],
    ["NEXT_PUBLIC_SUPABASE_URL", "https://user:secret@synthetic.supabase.invalid"],
    ["NEXT_PUBLIC_SUPABASE_URL", "https://synthetic.supabase.invalid/another-path"],
    ["NEXT_PUBLIC_SUPABASE_URL", "https://synthetic.supabase.invalid?issuer=other"],
  ])("keeps OAuth closed for an absent or invalid %s", (name, value) => {
    vi.stubEnv(name, value);
    expect(accessProps(LoginPage())).toEqual({ dreamTeamAccess: true, binding: null });
  });
});

it("shows direct access only inside the portal pilot",()=>{
  vi.stubEnv("TORO_LOGIN_PROVIDER","supabase");
  vi.stubEnv("VERCEL_ENV","preview");
  expect(accessProps(LoginPage())?.direct).toBe(true);
  vi.stubEnv("VERCEL_ENV","production");
  expect(accessProps(LoginPage())).toBeUndefined();
  vi.stubEnv("TORO_LOGIN_PROVIDER","unknown");
  expect(accessProps(LoginPage())).toBeUndefined();
});
