import { createHash, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { bookingPropertyDate, preparePublicBookingHandoff } from "./quote-handoff";

const MAX_BODY_BYTES = 4096;
const BODY_TIMEOUT_MS = 5000;

// Only public search inputs are accepted. No guest identity, payment or
// reservation reference is needed to prepare a link.
const searchInput = z.object({
  from: z.string().max(10),
  to: z.string().max(10),
  adults: z.number().int().min(1).max(70),
  children: z.number().int().min(0).max(20),
  rooms: z.number().int().min(1).max(20),
  childAges: z.array(z.number().int().min(0).max(17)).max(20).optional(),
  lang: z.enum(["es", "en"]).optional(),
}).strict();

function reply(status: number, body: unknown) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store, max-age=0" },
  });
}

function validKey(key: string | undefined) {
  return typeof key === "string" && /^[A-Za-z0-9_-]{32,128}$/.test(key);
}

function matchesKey(supplied: string | null, expected: string) {
  if (!validKey(supplied ?? undefined)) return false;
  const digest = (value: string) => createHash("sha256").update(value, "utf8").digest();
  return timingSafeEqual(digest(supplied!), digest(expected));
}

async function readBoundedJson(request: Request): Promise<
  { ok: true; value: unknown } | { ok: false; status: number }
> {
  const declared = request.headers.get("content-length");
  if (declared && /^\d+$/.test(declared) && Number(declared) > MAX_BODY_BYTES) {
    void request.body?.cancel().catch(() => {});
    return { ok: false, status: 413 };
  }
  if (!request.body) return { ok: false, status: 400 };
  const reader = request.body.getReader();
  const buffer = new Uint8Array(MAX_BODY_BYTES);
  let size = 0;
  let interrupted = request.signal.aborted;
  const deadline = Date.now() + BODY_TIMEOUT_MS;
  const interrupt = () => {
    interrupted = true;
    void reader.cancel().catch(() => {});
  };
  const timer = setTimeout(interrupt, BODY_TIMEOUT_MS);
  request.signal.addEventListener("abort", interrupt, { once: true });
  if (interrupted) interrupt();
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (interrupted || Date.now() >= deadline) {
        interrupt();
        return { ok: false, status: 408 };
      }
      if (done) break;
      if (size + value.byteLength > MAX_BODY_BYTES) {
        void reader.cancel().catch(() => {});
        return { ok: false, status: 413 };
      }
      buffer.set(value, size);
      size += value.byteLength;
    }
    const text = new TextDecoder("utf-8", { fatal: true }).decode(buffer.subarray(0, size));
    return { ok: true, value: JSON.parse(text) };
  } catch {
    return { ok: false, status: interrupted ? 408 : 400 };
  } finally {
    clearTimeout(timer);
    request.signal.removeEventListener("abort", interrupt);
    reader.releaseLock();
  }
}

/**
 * A narrow, stateless bridge for Meta. It never reads inventory, sends a
 * message, creates a reservation or calls an external service.
 */
export async function handleMetaBookingSearch(
  request: Request,
  config: { enabled: boolean; key?: string; now?: Date },
) {
  if (!config.enabled || !validKey(config.key)) return reply(404, { error: "unavailable" });
  if (request.method !== "POST") return reply(405, { error: "method_not_allowed" });
  if (!matchesKey(request.headers.get("x-toro-meta-key"), config.key!)) {
    return reply(401, { error: "unauthorized" });
  }
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return reply(415, { error: "json_required" });
  }
  const body = await readBoundedJson(request);
  if (!body.ok) return reply(body.status, { error: "invalid_body" });
  const parsed = searchInput.safeParse(body.value);
  if (!parsed.success) return reply(422, { error: "invalid_search" });
  const result = preparePublicBookingHandoff(parsed.data, bookingPropertyDate(config.now ?? new Date()));
  return reply(200, result);
}
