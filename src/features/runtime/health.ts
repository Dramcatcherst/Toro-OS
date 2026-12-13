import { createHash, timingSafeEqual } from "node:crypto";

import { resolveSupabaseWorkerSecret } from "@/lib/supabase/worker-config";
import { normalizeToroMcpResourceUrl } from "@/features/mcp/resource-url";

type ToroReadHealthConfig = {
  enabled: boolean;
  authConfigured: boolean;
  supabasePublicConfigured: boolean;
  mcpEnabled: boolean;
  mcpResourceConfigured: boolean;
  brainCanonicalReadEnabled: boolean;
  ownerAttentionReadEnabled: boolean;
  deployment: {
    environment: string | null;
    gitCommitSha: string | null;
    productionUrl: string | null;
  };
};

export type ToroRuntimeHealthConfig = ToroReadHealthConfig & {
  workerSecretConfigured: boolean;
  workerSecretSource: string | null;
  workerSecretLegacy: boolean | null;
};

export type ToroMcpRuntimeHealthConfig = ToroReadHealthConfig & {
  privilegedCredentialsPresent: boolean;
};

function exactTrue(value: string | undefined) {
  return value === "true";
}

function configured(value: string | undefined) {
  return Boolean(value?.trim());
}

function resourceUrlConfigured(value: string | undefined) {
  return normalizeToroMcpResourceUrl(value) !== null;
}

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

export function isToroRuntimeHealthEnabled(
  env: Record<string, string | undefined>,
) {
  return exactTrue(env.TORO_RUNTIME_HEALTH_ENABLED);
}

export function isToroRuntimeHealthAuthorized(
  authorizationHeader: string | null,
  env: Record<string, string | undefined>,
) {
  const expected = env.TORO_RUNTIME_HEALTH_TOKEN?.trim();
  if (!expected || !authorizationHeader?.startsWith("Bearer ")) return false;

  const received = authorizationHeader.slice("Bearer ".length).trim();
  if (!received) return false;

  return timingSafeEqual(digest(received), digest(expected));
}

function buildToroReadHealthConfig(
  env: Record<string, string | undefined>,
): ToroReadHealthConfig {
  return {
    enabled: isToroRuntimeHealthEnabled(env),
    authConfigured: configured(env.TORO_RUNTIME_HEALTH_TOKEN),
    supabasePublicConfigured:
      configured(env.NEXT_PUBLIC_SUPABASE_URL) &&
      (configured(env.SUPABASE_PUBLISHABLE_KEY) ||
        configured(env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)),
    mcpEnabled: exactTrue(env.TORO_MCP_ENABLED),
    mcpResourceConfigured: resourceUrlConfigured(env.TORO_MCP_RESOURCE_URL),
    brainCanonicalReadEnabled: exactTrue(
      env.TORO_BRAIN_CANONICAL_READ_ENABLED,
    ),
    ownerAttentionReadEnabled: exactTrue(
      env.TORO_OWNER_ATTENTION_READ_ENABLED,
    ),
    deployment: {
      environment: env.VERCEL_ENV?.trim() || null,
      gitCommitSha: env.VERCEL_GIT_COMMIT_SHA?.trim() || null,
      productionUrl: env.VERCEL_PROJECT_PRODUCTION_URL?.trim() || null,
    },
  };
}

export function buildToroRuntimeHealthConfig(
  env: Record<string, string | undefined>,
): ToroRuntimeHealthConfig {
  const workerSecret = resolveSupabaseWorkerSecret(env);
  return {
    ...buildToroReadHealthConfig(env),
    workerSecretConfigured: Boolean(workerSecret),
    workerSecretSource: workerSecret?.source ?? null,
    workerSecretLegacy: workerSecret?.legacy ?? null,
  };
}

export function buildToroMcpRuntimeHealthConfig(
  env: Record<string, string | undefined>,
): ToroMcpRuntimeHealthConfig {
  return {
    ...buildToroReadHealthConfig(env),
    // Even a malformed secret bundle is forbidden configuration on this host.
    // Presence inspection never parses, selects or uses a privileged credential.
    privilegedCredentialsPresent: ["SUPABASE_SECRET_KEY", "SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY"]
      .some(key => configured(env[key])),
  };
}
