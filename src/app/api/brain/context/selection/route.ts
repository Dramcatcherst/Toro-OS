import { NextResponse } from "next/server";

import {
  parseToroOrganizationId,
  serializeToroOrganizationPreference,
  toroOrganizationCookieOptions,
  TORO_ACTIVE_ORGANIZATION_COOKIE,
} from "@/features/context/organization-selection";
import { resolveToroContext } from "@/features/context/resolver";
import { withAuthBudget } from "@/features/auth/request-budget";
import type { ContextSelectionAcknowledgement } from "@/features/auth/context-selection-response";
import { parsePortalReturnView, portalContextChoiceHref, portalReturnHref } from "@/features/auth/safe-next";
import { portalAvailableViews, resolvePortalView, type PortalView } from "@/features/portal/portal-navigation-state";
import { canReadHotelDirectory } from "@/features/tools/directory";
import { isPortalV18NavigationPath, isPortalPagePath } from "@/features/auth/portal-paths";
import { isPortalDeployment } from "@/lib/server/public-demo";

const MAXIMUM_BODY_BYTES = 512;
const FORM_MEDIA_TYPE = "application/x-www-form-urlencoded";

type ContextSelectionInput =
  | { intent: "clear"; returnView: PortalView | null; returnV18: string | null }
  | { intent: "select"; organizationId: string; returnView: PortalView | null; returnV18: string | null };

function privateResponse(response: NextResponse) {
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  return response;
}

function boundaryFailure(status: 403 | 404 | 413) {
  return privateResponse(NextResponse.json(
    { state: "context_selection_unavailable" },
    { status },
  ));
}

function requestsAcknowledgement(request: Request) {
  return request.headers.get("accept")?.split(",").some(entry => {
    const [mediaType, ...parameters] = entry.trim().toLowerCase().split(";");
    if (mediaType.trim() !== "application/json") return false;
    const quality = parameters.find(parameter => parameter.trim().startsWith("q="));
    return quality === undefined || Number(quality.trim().slice(2)) > 0;
  }) === true;
}

type SelectionResult = ContextSelectionAcknowledgement | {
  state: "context_selection_unavailable";
  destination: string;
  status: 400 | 401 | 403 | 503;
};

function respondWithPreference(
  request: Request,
  result: SelectionResult,
  preferenceValue: string | null,
) {
  const response = privateResponse(requestsAcknowledgement(request)
    ? NextResponse.json(result.state === "context_selection_unavailable"
      ? { state: result.state } : result,
      { status: result.state === "context_selection_unavailable" ? result.status : 200 })
    : NextResponse.redirect(new URL(result.destination, request.url), 303));
  response.headers.set("Vary", "Accept");
  const options = toroOrganizationCookieOptions(request.url);
  if (preferenceValue) {
    // No Max-Age or Expires: the selected scope is intentionally session-only.
    response.cookies.set(TORO_ACTIVE_ORGANIZATION_COOKIE, preferenceValue, options);
  } else {
    response.cookies.set(TORO_ACTIVE_ORGANIZATION_COOKIE, "", { ...options, maxAge: 0 });
  }
  return response;
}

async function limitedText(request: Request, signal: AbortSignal) {
  const contentLength = request.headers.get("content-length");
  if (contentLength !== null) {
    const parsedLength = Number(contentLength);
    if (!Number.isInteger(parsedLength) || parsedLength < 0 || parsedLength > MAXIMUM_BODY_BYTES) {
      throw new Error("invalid_content_length");
    }
  }
  if (!request.body) throw new Error("missing_body");

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let result = "";
  let size = 0;
  const cancel = () => { void reader.cancel().catch(() => {}); };
  signal.addEventListener("abort", cancel, { once: true });
  try {
    signal.throwIfAborted();
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > MAXIMUM_BODY_BYTES) throw new Error("oversized_body");
      result += decoder.decode(chunk.value, { stream: true });
    }
    signal.throwIfAborted();
    return result + decoder.decode();
  } finally {
    signal.removeEventListener("abort", cancel);
    cancel();
  }
}

function parseInput(body: string): ContextSelectionInput | null {
  const values = new URLSearchParams(body);
  const keys = [...values.keys()];
  if (keys.some((key) => key !== "intent" && key !== "organizationId" && key !== "returnView" && key !== "returnV18")) return null;

  const intents = values.getAll("intent");
  const organizationIds = values.getAll("organizationId");
  const returnValues = values.getAll("returnView");
  if (returnValues.length > 1) return null;
  const returnView = returnValues.length ? parsePortalReturnView(returnValues[0]) : null;
  if (returnValues.length && !returnView) return null;
  const v18Values = values.getAll("returnV18");
  if (v18Values.length > 1 || (v18Values.length && returnValues.length)) return null;
  const returnV18 = v18Values[0] ?? null;
  if (returnV18 !== null && (!isPortalV18NavigationPath(returnV18) || !isPortalPagePath(returnV18))) return null;
  const preferenceKeys = returnValues.length + v18Values.length;
  if (intents.length !== 1) return null;

  if (intents[0] === "clear" && organizationIds.length === 0 && keys.length === 1 + preferenceKeys) {
    return { intent: "clear", returnView, returnV18 };
  }
  if (intents[0] !== "select" || organizationIds.length !== 1 || keys.length !== 2 + preferenceKeys) return null;

  const organizationId = parseToroOrganizationId(organizationIds[0]);
  return organizationId ? { intent: "select", organizationId, returnView, returnV18 } : null;
}

export async function POST(request: Request) {
  if (!isPortalDeployment()) return boundaryFailure(404);

  const expectedOrigin = new URL(request.url).origin;
  const fetchSite = request.headers.get("sec-fetch-site")?.trim().toLowerCase();
  const mediaType = request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase();
  if (
    request.method !== "POST" ||
    request.headers.has("Next-Action") ||
    request.headers.get("origin") !== expectedOrigin ||
    (fetchSite !== undefined && fetchSite !== "same-origin") ||
    mediaType !== FORM_MEDIA_TYPE
  ) {
    return boundaryFailure(403);
  }

  let body: string;
  try {
    body = await withAuthBudget(5_000, signal => limitedText(request, signal), request.signal);
  } catch {
    return boundaryFailure(413);
  }

  const input = parseInput(body);
  if (!input) {
    return respondWithPreference(request, {
      state: "context_selection_unavailable", destination: "/my-toro?context=invalid", status: 400,
    }, null);
  }
  const choicePath = input.returnV18 ?? (input.returnView ? portalContextChoiceHref(input.returnView) : "/my-toro");
  const failedChoicePath = `${choicePath}${input.returnView ? "&" : "?"}context=invalid`;
  const loginPath = `/login?next=${(input.returnView || input.returnV18) ? encodeURIComponent(choicePath) : choicePath}`;

  try {
    if (input.intent === "clear") {
      const context = await resolveToroContext({ mode: "personal" });
      return respondWithPreference(
        request,
        context ? { state: "cleared", destination: choicePath }
          : { state: "context_selection_unavailable", destination: loginPath, status: 401 },
        null,
      );
    }

    const context = await resolveToroContext({
      mode: "organization",
      orgId: input.organizationId,
    });
    if (
      !context ||
      context.mode !== "organization" ||
      context.orgId !== input.organizationId ||
      context.membership?.orgId !== input.organizationId ||
      context.membership.status !== "active" ||
      !context.availableOrgIds.includes(input.organizationId) ||
      !context.allowedDataScopes.includes("work_org") ||
      context.canUsePersonalVault ||
      !context.canUseOrganizationData ||
      context.requiresContextChoice
    ) {
      return respondWithPreference(request, {
        state: "context_selection_unavailable", destination: failedChoicePath, status: 403,
      }, null);
    }

    return respondWithPreference(
      request,
      { state: "selected", destination: input.returnV18 ?? (input.returnView ? portalReturnHref(resolvePortalView({ view: input.returnView },
        portalAvailableViews(canReadHotelDirectory(context)))) : "/my-toro") },
      serializeToroOrganizationPreference(context.userId, input.organizationId),
    );
  } catch {
    return respondWithPreference(request, {
      state: "context_selection_unavailable", destination: failedChoicePath, status: 503,
    }, null);
  }
}
