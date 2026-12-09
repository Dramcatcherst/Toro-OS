import { withAuthBudget } from "@/features/auth/request-budget";
import { isSameOriginPortalWrite } from "@/features/auth/portal-write-origin";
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

function back(result: string, question?: number) {
  const search = new URLSearchParams();
  if (result !== "recorded") search.set("resultado", result);
  if (question) search.set("pregunta", String(question));
  const anchor = question ? `pregunta-${question}` : "decisiones";
  return redirectTo(`/portal/pendientes?${search}#${anchor}`);
}

function redirectTo(path: string) {
  return new Response(null, { status: 303, headers: { ...privateHeaders, Location: path } });
}

export async function POST(request: Request) {
  if (!isPortalDeployment()) return new Response(null, { status: 404, headers: privateHeaders });
  if (request.headers.has("Next-Action") || !isSameOriginPortalWrite(request)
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
    return back("invalid");
  }
  const input = pendingAnswerInput.safeParse(Object.fromEntries(form));
  if (!input.success) return back("invalid");

  try {
    const context = await resolveToroContext({ mode: "organization" });
    if (!context) {
      const number = input.data.number;
      const next = encodeURIComponent(`/portal/pendientes?pregunta=${number}#pregunta-${number}`);
      return redirectTo(`/login?next=${next}`);
    }
    const owner = await pendingOwnerClient(context);
    if (!owner) return new Response(null, { status: 403, headers: privateHeaders });
    const result = await recordPendingAnswer(owner, input.data);
    if (result === "unavailable") return back("access", input.data.number);
    return back(result, input.data.number);
  } catch {
    return back("error", input.data.number);
  }
}
