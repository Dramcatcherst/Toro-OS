import { NextResponse } from "next/server";
import { resolveToroContext } from "@/features/context/resolver";
import { loadOwnSchedule } from "@/features/people/own-schedule-server";
import { ownScheduleScope, validOwnSchedulePeriod } from "@/features/people/own-schedule";
import { TORO_TIME_ZONE } from "@/lib/reporting-policy";
import { isPublicDemo } from "@/lib/server/public-demo";

export const dynamic = "force-dynamic";

function respond(body: object, status: number) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store, max-age=0" } });
}

export async function GET(request: Request) {
  try {
    if (isPublicDemo()) return respond({ state: "disabled" }, 403);
    const context = await resolveToroContext({ mode: "organization" });
    if (!context) return respond({ state: "denied" }, 401);
    if (!ownScheduleScope(context)) return respond({ state: "denied" }, 403);
    const params = new URL(request.url).searchParams;
    if ([...params.keys()].some(key => key !== "from" && key !== "to") ||
        params.getAll("from").length !== 1 || params.getAll("to").length !== 1) {
      return respond({ state: "invalid_period" }, 400);
    }
    const period = { from: params.get("from")!, to: params.get("to")!, timeZone: TORO_TIME_ZONE };
    if (!validOwnSchedulePeriod(period)) return respond({ state: "invalid_period" }, 400);
    const result = await loadOwnSchedule(context, period);
    const status = result.state === "ready" ? 200 : result.state === "invalid_period" ? 400 :
      result.state === "denied" || result.state === "disabled" ? 403 : 503;
    return respond(result, status);
  } catch {
    return respond({ state: "unavailable" }, 503);
  }
}
