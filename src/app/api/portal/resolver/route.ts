import { NextResponse } from "next/server";
import { withAuthBudget } from "@/features/auth/request-budget";
import { resolveToroContext } from "@/features/context/resolver";
import { canReviewPortalFeedback, canUsePortalFeedback, feedbackIntentSchema } from "@/features/portal/resolver";
import { savePortalFeedback } from "@/features/portal/resolver-server";
import { isPublicDemo } from "@/lib/server/public-demo";

function respond(status: number, data?: unknown) {
  return NextResponse.json(data ?? { saved: false }, { status, headers: { "Cache-Control": "private, no-store, max-age=0" } });
}

async function parseBody(request: Request, signal: AbortSignal) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let text = "";
  let bytes = 0;
  const cancel = () => { void reader.cancel().catch(() => {}); };
  signal.addEventListener("abort", cancel, { once: true });
  try {
    for (;;) {
      signal.throwIfAborted();
      const chunk = await reader.read();
      if (chunk.done) break;
      bytes += chunk.value.byteLength;
      if (bytes > 4096) return null;
      text += decoder.decode(chunk.value, { stream: true });
    }
    return JSON.parse(text + decoder.decode()) as unknown;
  } catch { return null; }
  finally { signal.removeEventListener("abort", cancel); cancel(); }
}

export async function POST(request: Request) {
  if (isPublicDemo()) return respond(404);
  const site = request.headers.get("sec-fetch-site");
  if (request.headers.get("origin") !== new URL(request.url).origin || request.headers.has("Next-Action") ||
      (site !== null && site !== "same-origin") || request.headers.get("content-type")?.split(";", 1)[0].trim() !== "application/json") {
    return respond(403);
  }
  try {
    const parsed = feedbackIntentSchema.safeParse(await withAuthBudget(2000, signal => parseBody(request, signal), request.signal));
    if (!parsed.success) return respond(400);
    const context = await resolveToroContext({ mode: "organization" });
    if (!context) return respond(401);
    const intent = parsed.data;
    if (context.orgId !== intent.orgId || !canUsePortalFeedback(context) ||
        (intent.intent === "resolve" && !canReviewPortalFeedback(context))) return respond(403);
    const result = await savePortalFeedback(intent);
    return respond(result.status, result.status === 200 ? result.entry : undefined);
  } catch { return respond(503); }
}
