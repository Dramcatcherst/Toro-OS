import { NextResponse } from "next/server";
import { publicDemoResponse } from "@/lib/server/public-demo";
import { resolveToroContext } from "@/features/context/resolver";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ownScheduleScope, validOwnSchedulePeriod } from "@/features/people/own-schedule";
import { loadOwnScheduleWithClient } from "@/features/people/own-schedule-server";

export const dynamic = "force-dynamic";
const reply = (body: object, status: number) => NextResponse.json(body, {
  status, headers: { "Cache-Control": "private, no-store" },
});

export async function GET(request: Request) {
  const demo = publicDemoResponse();
  if (demo) return demo;
  try {
    const context = await resolveToroContext({ mode: "organization" });
    if (!context) return reply({ state: "denied" }, 401);
    if (context.requiresContextChoice) return reply({ state: "context_choice_required" }, 409);
    const scope = ownScheduleScope(context);
    if (!scope) return reply({ state: "denied" }, 403);
    const params = new URL(request.url).searchParams;
    if ([...params.keys()].some(key => key !== "from" && key !== "to") ||
        params.getAll("from").length !== 1 || params.getAll("to").length !== 1)
      return reply({ state: "invalid_period" }, 400);
    const client = await createServerSupabaseClient();
    // Use only property metadata visible to the authenticated caller.
    // Multiple properties are ambiguous until employee/property binding is available.
    const { data, error } = await client.from("properties").select("timezone")
      .eq("org_id", scope.orgId).limit(2);
    if (error || !Array.isArray(data) || data.length !== 1 ||
        typeof data[0]?.timezone !== "string")
      return reply({ state: "unavailable" }, 503);
    const period = { from: params.get("from")!, to: params.get("to")!, timeZone: data[0].timezone };
    if (!validOwnSchedulePeriod(period)) return reply({ state: "invalid_period" }, 400);
    const view = await loadOwnScheduleWithClient(context, client, period);
    return reply(view, view.state === "ready" ? 200 : view.state === "denied" ? 403 :
      view.state === "invalid_period" ? 400 : 503);
  } catch {
    return reply({ state: "unavailable" }, 503);
  }
}
