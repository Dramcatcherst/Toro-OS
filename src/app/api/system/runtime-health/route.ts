import { internalCapabilityEnabled, isMcpDeployment, publicDemoResponse } from "@/lib/server/public-demo";
import { withAuthBudget } from "@/features/auth/request-budget";
import { SUPABASE_READ_TIMEOUT_MS } from "@/lib/supabase/read-fetch";
import { createWorkerSupabaseClient } from "@/lib/supabase/worker";
import {
  buildToroRuntimeHealthConfig,
  buildToroMcpRuntimeHealthConfig,
  isToroRuntimeHealthAuthorized,
  isToroRuntimeHealthEnabled,
} from "@/features/runtime/health";

function noStoreHeaders() {
  return {
    "cache-control": "no-store, max-age=0",
  };
}

export async function GET(request: Request) {
  const demo = publicDemoResponse();
  if (demo) return demo;
  if (!internalCapabilityEnabled("TORO_RUNTIME_HEALTH_ENABLED") || !isToroRuntimeHealthEnabled(process.env)) {
    return new Response(null, {
      status: 404,
      headers: noStoreHeaders(),
    });
  }

  if (
    !isToroRuntimeHealthAuthorized(
      request.headers.get("authorization"),
      process.env,
    )
  ) {
    return Response.json(
      { state: "unauthorized" },
      { status: 401, headers: noStoreHeaders() },
    );
  }

  if (isMcpDeployment()) {
    const config = buildToroMcpRuntimeHealthConfig(process.env);
    const configured = config.authConfigured && config.supabasePublicConfigured &&
      config.mcpResourceConfigured && !config.privilegedCredentialsPresent;
    // This host cannot run the internal worker probe. A configuration diagnostic
    // is never proof of database reachability, an OAuth caller or a scoped read.
    return Response.json(
      {
        state: configured ? "configuration_only" : "unconfigured",
        profile: "mcp",
        runtimeVerified: false,
        config,
        mcp: { connectivityVerified: false, authenticatedReadVerified: false },
      },
      { status: configured ? 200 : 503, headers: noStoreHeaders() },
    );
  }

  const config = buildToroRuntimeHealthConfig(process.env);

  if (
    !config.authConfigured ||
    !config.supabasePublicConfigured ||
    !config.workerSecretConfigured
  ) {
    return Response.json(
      {
        state: "unconfigured",
        config,
        controlPlane: {
          reachable: false,
          runsReadable: false,
          receiptsReadable: false,
        },
      },
      { status: 503, headers: noStoreHeaders() },
    );
  }

  try {
    const [runs, receipts, invalidLeases] = await withAuthBudget(SUPABASE_READ_TIMEOUT_MS, async signal => {
      const supabase = createWorkerSupabaseClient({ signal });
      const observedAt = new Date().toISOString();
      return Promise.all([
      supabase
        .from("toro_execution_runs")
        .select("id", { count: "exact", head: true }),
      supabase
        .from("toro_execution_receipts")
        .select("id", { count: "exact", head: true }),
      supabase
        .from("toro_execution_runs")
        .select("id", { count: "exact", head: true })
        .in("status", ["claimed", "running", "verifying"])
        .or(`lease_expires_at.is.null,lease_expires_at.lte.${observedAt}`),
      ]);
    }, request.signal);

    const runsReadable = !runs.error;
    const receiptsReadable = !receipts.error;
    const reachable = runsReadable && receiptsReadable;
    const leaseProbeReadable = !invalidLeases.error && typeof invalidLeases.count === "number" &&
      Number.isSafeInteger(invalidLeases.count) && invalidLeases.count >= 0;
    const invalidLeaseCount = leaseProbeReadable ? invalidLeases.count : null;
    const ready = reachable && leaseProbeReadable && invalidLeaseCount === 0;

    return Response.json(
      {
        state: ready ? "ready" : "degraded",
        config,
        controlPlane: {
          reachable,
          runsReadable,
          receiptsReadable,
          runCount: runsReadable ? (runs.count ?? null) : null,
          receiptCount: receiptsReadable ? (receipts.count ?? null) : null,
          leaseProbeReadable,
          invalidLeaseCount,
          leaseRecoveryRequired: leaseProbeReadable ? invalidLeaseCount! > 0 : null,
        },
      },
      {
        status: ready ? 200 : 503,
        headers: noStoreHeaders(),
      },
    );
  } catch {
    return Response.json(
      {
        state: "degraded",
        config,
        controlPlane: {
          reachable: false,
          runsReadable: false,
          receiptsReadable: false,
        },
      },
      { status: 503, headers: noStoreHeaders() },
    );
  }
}
