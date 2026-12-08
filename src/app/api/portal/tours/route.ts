import { NextResponse } from "next/server";
import { isPublicDemo } from "@/lib/server/public-demo";
import { readTourHistoryPage } from "@/features/portal/hotel-tour-history-action";
import { requestHotelTour } from "@/features/portal/hotel-tour-request-action";
import { observeTourCommission } from "@/features/portal/hotel-tour-commission-action";
import { readBoundedText } from "@/lib/server/bounded-text";

export const dynamic = "force-dynamic";
function reply(result: { state: string }, status?: number) {
  const code =
    status ??
    ({ invalid: 400, denied: 403, unavailable: 503 } as Record<string, number>)[result.state] ??
    200;
  return NextResponse.json(result, {
    status: code,
    headers: { "Cache-Control": "private, no-store, max-age=0" },
  });
}
export async function GET(request: Request) {
  if (isPublicDemo()) return reply({ state: "denied" }, 404);
  const query = new URL(request.url).searchParams;
  const result = await readTourHistoryPage({
    actorId: query.get("actor") ?? "",
    revision: query.get("revision") ?? "",
    offset: Number(query.get("offset")),
  });
  return reply(result);
}
export async function POST(request: Request) {
  if (isPublicDemo()) return reply({ state: "denied" }, 404);
  if (
    request.headers.get("origin") !== new URL(request.url).origin ||
    request.headers.has("Next-Action") ||
    (request.headers.get("sec-fetch-site") ?? "same-origin") !== "same-origin"
  )
    return reply({ state: "denied" }, 403);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json")
    return reply({ state: "invalid" }, 415);
  try {
    const body = JSON.parse(await readBoundedText(request.body, 2048, AbortSignal.timeout(5000)));
    if (body?.kind === "request") return reply(await requestHotelTour(body.data));
    if (body?.kind === "commission") return reply(await observeTourCommission(body.data));
  } catch {
    return reply({ state: "invalid" }, 400);
  }
  return reply({ state: "invalid" }, 400);
}
