import { NextResponse } from "next/server";
import { resolveToroContext } from "@/features/context/resolver";
import { loadOwnScheduleWithClient } from "@/features/people/own-schedule-server";
import { ownScheduleScope, validOwnSchedulePeriod } from "@/features/people/own-schedule";
import { createServerSupabaseClient } from "@/lib/supabase/server";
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
    if (context.requiresContextChoice) return respond({ state: "context_choice_required" }, 409);
    const scope = ownScheduleScope(context);
    if (!scope) return respond({ state: "denied" }, 403);
    const params = new URL(request.url).searchParams;
    if ([...params.keys()].some(key => key !== "from" && key !== "to") ||
        params.getAll("from").length !== 1 || params.getAll("to").length !== 1) {
      return respond({ state: "invalid_period" }, 400);
    }
    const dates = { from: params.get("from")!, to: params.get("to")! };
    if (!validOwnSchedulePeriod({ ...dates, timeZone: "UTC" })) return respond({ state: "invalid_period" }, 400);
    const client = await createServerSupabaseClient();
    const { data, error } = await client.from("properties").select("timezone")
      .eq("org_id", scope.orgId).limit(2);
    if (error || !Array.isArray(data) || data.length !== 1 ||
        typeof data[0]?.timezone !== "string") return respond({ state: "unavailable" }, 503);
    const period = { ...dates, timeZone: data[0].timezone };
    if (!validOwnSchedulePeriod(period)) return respond({ state: "unavailable" }, 503);
    const result = await loadOwnScheduleWithClient(context, client, period);
    const status = result.state === "ready" ? 200 : result.state === "invalid_period" ? 400 :
      result.state === "denied" || result.state === "disabled" ? 403 : 503;
    return respond(result, status);
  } catch {
    return respond({ state: "unavailable" }, 503);
  }
}
