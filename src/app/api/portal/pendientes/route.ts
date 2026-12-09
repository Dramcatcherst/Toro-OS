import { withAuthBudget } from "@/features/auth/request-budget";
import { resolveToroContext } from "@/features/context/resolver";
import { pendingAnswerInput, pendingOwnerClient, recordPendingAnswer } from "@/features/portal/pending-audit-server";
import { isPortalDeployment } from "@/lib/server/public-demo";

const privateHeaders = { "Cache-Control": "private, no-store, max-age=0" };
const fields = ["questionnaire", "number", "choice", "reference", "version"] as const;

async function readForm(request: Request, signal: AbortSignal) {
  const maxBytes = 4096;
  if (!request.body || Number(request.headers.get("content-length")) > maxBytes) throw new Error("Invalid form");
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const cancel = () => { void reader.cancel().catch(() => {}); };
  signal.addEventListener("abort", cancel, { once: true });
  let bytes = 0;
  let body = "";
  try {
    signal.throwIfAborted();
    for (;;) {
      const { value, done } = await reader.read();
      signal.throwIfAborted();
      if (done) break;
      bytes += value.length;
      if (bytes > maxBytes) throw new Error("Invalid form");
      body += decoder.decode(value, { stream: true });
    }
    return new URLSearchParams(body + decoder.decode());
  } finally {
    signal.removeEventListener("abort", cancel);
    cancel();
  }
}

function back(request: Request, result: string, question?: number) {
  const url = new URL("/portal/pendientes", request.url);
  if (result !== "recorded") url.searchParams.set("resultado", result);
  if (question) url.searchParams.set("pregunta", String(question));
  url.hash = question ? `pregunta-${question}` : "decisiones";
  return new Response(null, { status: 303, headers: { ...privateHeaders, Location: url.href } });
}

export async function POST(request: Request) {
  if (!isPortalDeployment()) return new Response(null, { status: 404, headers: privateHeaders });
  const fetchSite = request.headers.get("sec-fetch-site");
  if (request.headers.has("Next-Action") || request.headers.get("origin") !== new URL(request.url).origin
    || (fetchSite !== null && fetchSite !== "same-origin")
    || request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase()
      !== "application/x-www-form-urlencoded") {
    return new Response(null, { status: 403, headers: privateHeaders });
  }
  let form: URLSearchParams;
  try {
    form = await withAuthBudget(5_000, signal => readForm(request, signal), request.signal);
  } catch {
    return new Response(null, { status: 413, headers: privateHeaders });
  }
  if ([...form].length !== fields.length || fields.some(field => form.getAll(field).length !== 1)) {
    return back(request, "invalid");
  }
  const input = pendingAnswerInput.safeParse(Object.fromEntries(form));
  if (!input.success) return back(request, "invalid");

  try {
    const context = await resolveToroContext({ mode: "organization" });
    if (!context) {
      const login = new URL("/login", request.url);
      login.searchParams.set("next", `/portal/pendientes?pregunta=${input.data.number}#pregunta-${input.data.number}`);
      return new Response(null, { status: 303, headers: { ...privateHeaders, Location: login.href } });
    }
    const owner = await pendingOwnerClient(context);
    if (!owner) return new Response(null, { status: 403, headers: privateHeaders });
    const result = await recordPendingAnswer(owner, input.data);
    if (result === "unavailable") return back(request, "access", input.data.number);
    return back(request, result, input.data.number);
  } catch {
    return back(request, "error", input.data.number);
  }
}
