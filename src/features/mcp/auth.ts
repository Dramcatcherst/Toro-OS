import "server-only";
import { isPublicDemo } from "@/lib/server/public-demo";

import { Buffer } from "node:buffer";

import type { AuthInfo } from "@modelcontextprotocol/server";

import { canonicalScopeRefForOrgId } from "@/features/brain/canonical-read";
import { resolveToroContextWithSupabase, type ToroContextFailure } from "@/features/context/resolver";
import { getToroMcpRuntimeConfig } from "@/features/mcp/config";
import type { ToroMcpReadRuntime } from "@/features/mcp/read-adapter-server";
import {
  createBearerSupabaseClient,
  verifySupabaseBearerToken,
  type BearerReadBudget,
} from "@/lib/supabase/bearer";

type JwtClaims = {
  iss?: unknown;
  sub?: unknown;
  aud?: unknown;
  exp?: unknown;
  nbf?: unknown;
  client_id?: unknown;
  scope?: unknown;
};

function decodeVerifiedJwtClaims(accessToken: string): JwtClaims {
  const payload = accessToken.split(".")[1];
  if (!payload) return {};

  try {
    const decoded = Buffer.from(payload, "base64url").toString("utf8");
    const value = JSON.parse(decoded);
    return value && typeof value === "object" ? (value as JwtClaims) : {};
  } catch {
    return {};
  }
}

function scopesFromClaims(claims: JwtClaims) {
  if (typeof claims.scope === "string") {
    return claims.scope
      .split(/\s+/)
      .map((scope) => scope.trim())
      .filter(Boolean);
  }

  if (Array.isArray(claims.scope)) {
    return claims.scope.filter(
      (scope): scope is string => typeof scope === "string" && Boolean(scope.trim()),
    );
  }

  return [];
}

export async function verifyToroMcpBearerToken(
  _request: Request,
  bearerToken?: string,
  budget?: BearerReadBudget,
): Promise<AuthInfo | undefined> {
  if (!bearerToken) return undefined;
  const config = getToroMcpRuntimeConfig();
  if (!config) return undefined;

  const verified = await verifySupabaseBearerToken(bearerToken, budget);
  if (!verified) return undefined;

  // Supabase verifies the credential; TORO additionally verifies that the
  // delegated token was issued for this MCP resource, not a generic session.
  const claims = decodeVerifiedJwtClaims(bearerToken);
  const audienceMatches = typeof claims.aud === "string"
    ? claims.aud === config.resourceUrl
    : Array.isArray(claims.aud)
      && claims.aud.every(audience => typeof audience === "string")
      && claims.aud.includes(config.resourceUrl);
  const now = Date.now() / 1000;
  if (
    !audienceMatches
    || claims.iss !== config.authServerUrl
    || typeof claims.sub !== "string" || claims.sub !== verified.user.id
    || typeof claims.exp !== "number" || !Number.isFinite(claims.exp) || claims.exp <= now
    || (claims.nbf !== undefined
      && (typeof claims.nbf !== "number" || !Number.isFinite(claims.nbf) || claims.nbf > now))
    || typeof claims.client_id !== "string" || !claims.client_id.trim()
  ) return undefined;

  return {
    token: bearerToken,
    clientId: claims.client_id,
    scopes: scopesFromClaims(claims),
    expiresAt: claims.exp,
    resource: new URL(config.resourceUrl),
    extra: {
      userId: verified.user.id,
    },
  };
}

function contextFailureError(failure?: ToroContextFailure): NonNullable<ToroMcpReadRuntime["error"]> {
  if (failure === "membership_source") return {
    code: "capability_unavailable",
    message: "The canonical membership source is unavailable to this authenticated read client.",
    retryable: false,
  };
  if (failure === "membership_transport" || failure === "role_transport") return {
    code: "degraded",
    message: "The authorized TORO context could not be retrieved. Retry when the identity data source is available.",
    retryable: true,
  };
  return {
    code: "forbidden",
    message: "The authenticated TORO identity has no readable organization context.",
    retryable: false,
  };
}

export async function resolveToroMcpBearerRuntime(
  bearerToken: string,
  scopeRef?: string,
  budget?: BearerReadBudget,
): Promise<ToroMcpReadRuntime> {
  if (isPublicDemo()) {
    return { error: {
      code: "capability_unavailable",
      message: "Operational reads are disabled in the public demo.",
      retryable: false,
    } };
  }
  const client = createBearerSupabaseClient(bearerToken, budget);
  let contextFailure: ToroContextFailure | undefined;

  let context = await resolveToroContextWithSupabase(
    client,
    { mode: "organization" },
    bearerToken,
    code => { contextFailure = code; },
    { requireCanonicalMembership: true },
  );

  if (!context) {
    return {
      supabase: client,
      error: contextFailureError(contextFailure),
    };
  }

  if (scopeRef) {
    const orgId = context.availableOrgIds.find(
      (candidate) => canonicalScopeRefForOrgId(candidate) === scopeRef,
    );

    if (!orgId) {
      return {
        supabase: client,
        error: {
          code: "forbidden",
          message: "The requested TORO scope is not available to this identity.",
          retryable: false,
        },
      };
    }

    contextFailure = undefined;
    context = await resolveToroContextWithSupabase(
      client,
      { mode: "organization", orgId },
      bearerToken,
      code => { contextFailure = code; },
      { requireCanonicalMembership: true },
    );

    if (!context) {
      return {
        supabase: client,
        error: contextFailureError(contextFailure),
      };
    }
  }

  return {
    context,
    supabase: client,
  };
}
