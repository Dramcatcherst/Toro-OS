import "server-only";

// All six read tools fit below 16 KiB even at their UTF-8 field maxima.
// Keep room for initialize/client metadata, while bounding work before the
// mcp-handler wrapper clones/parses JSON and before the SDK validates it.
const MAX_REQUEST_BYTES = 16 * 1024;
const MAX_REQUEST_ELEMENTS = 256;
const MAX_REQUEST_DEPTH = 16;
const BODY_READ_TIMEOUT_MS = 10_000;
export const TORO_MCP_MAX_TOOL_INPUT_ELEMENTS = 128;

function rejection(status: number, code: number, message: string) {
  return Response.json(
    { jsonrpc: "2.0", id: null, error: { code, message } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

function overLimit() {
  return rejection(413, -32600, "TORO MCP request exceeds its input limits.");
}

/** Iterative traversal: do not recurse over attacker-controlled JSON depth. */
function withinStructureBudget(value: unknown, maxElements: number) {
  const pending = [{ value, depth: 0 }];
  let elements = 0;
  while (pending.length > 0) {
    const entry = pending.pop()!;
    if (entry.depth > MAX_REQUEST_DEPTH) return false;
    if (entry.value === null || typeof entry.value !== "object") continue;
    const keys = Object.keys(entry.value);
    elements += keys.length;
    if (elements > maxElements) return false;
    for (const key of keys) {
      pending.push({
        value: (entry.value as Record<string, unknown>)[key],
        depth: entry.depth + 1,
      });
    }
  }
  return true;
}

function withinInputBudget(body: unknown) {
  if (!withinStructureBudget(body, MAX_REQUEST_ELEMENTS)) return false;
  // Check each potential call before any schema validation, including an
  // unsupported batch: the SDK remains responsible for protocol validity.
  for (const message of Array.isArray(body) ? body : [body]) {
    if (message === null || typeof message !== "object" || message.method !== "tools/call") continue;
    const params = message.params;
    if (params !== null && typeof params === "object" &&
      !withinStructureBudget(params.arguments, TORO_MCP_MAX_TOOL_INPUT_ELEMENTS)) return false;
  }
  return true;
}

/** Called only after withMcpAuth has established the request's identity. */
export async function boundToroMcpRequest(request: Request): Promise<Request | Response> {
  if (request.method !== "POST") return request;
  const declaredLength = request.headers.get("content-length");
  if (declaredLength && /^\d+$/.test(declaredLength) && Number(declaredLength) > MAX_REQUEST_BYTES) {
    void request.body?.cancel().catch(() => {});
    return overLimit();
  }
  if (!request.body) return rejection(400, -32700, "Invalid MCP request body.");

  // Read the original stream. Cloning here would tee an unbounded input before
  // enforcing the cap. Content-Length is only an early rejection hint.
  const reader = request.body.getReader();
  const buffer = new Uint8Array(MAX_REQUEST_BYTES);
  let totalBytes = 0;
  let interrupted = request.signal.aborted;
  const deadline = Date.now() + BODY_READ_TIMEOUT_MS;
  const cancel = () => { void reader.cancel().catch(() => {}); };
  const interrupt = () => { interrupted = true; cancel(); };
  const timer = setTimeout(interrupt, BODY_READ_TIMEOUT_MS);
  request.signal.addEventListener("abort", interrupt, { once: true });
  if (interrupted) cancel();

  try {
    while (true) {
      const { value, done } = await reader.read();
      // Check elapsed time too: a stream of immediately ready/empty chunks
      // can keep promise continuations busy before the timer gets to run.
      if (interrupted || Date.now() >= deadline) {
        cancel();
        return rejection(408, -32600, "MCP request body was not available in time.");
      }
      if (done) break;
      if (totalBytes + value.byteLength > MAX_REQUEST_BYTES) {
        cancel();
        return overLimit();
      }
      buffer.set(value, totalBytes);
      totalBytes += value.byteLength;
    }
  } catch {
    return rejection(400, -32700, "Invalid MCP request body.");
  } finally {
    clearTimeout(timer);
    request.signal.removeEventListener("abort", interrupt);
    reader.releaseLock();
  }

  const bytes = buffer.subarray(0, totalBytes);
  let parsed: unknown;
  try {
    parsed = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    return rejection(400, -32700, "Invalid MCP request body.");
  }
  if (!withinInputBudget(parsed)) return overLimit();

  const bounded = new Request(request, { body: bytes });
  bounded.headers.set("content-length", String(totalBytes));
  // Request construction copies headers/signal, but not the identity attached
  // by withMcpAuth. Preserve that exact verified object for SDK tool context.
  bounded.auth = request.auth;
  return bounded;
}
