import { NextResponse } from "next/server";
import { publicDemoResponse } from "@/lib/server/public-demo";
import { resolveToroContext } from "@/features/context/resolver";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ownScheduleScope } from "@/features/people/own-schedule";
import { loadOwnScheduleForDates, scheduleDates } from "@/features/people/own-schedule-period-server";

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
    const dates = scheduleDates(new URL(request.url).searchParams);
    if (!dates) return reply({ state: "invalid_period" }, 400);
    const client = await createServerSupabaseClient();
    const view = await loadOwnScheduleForDates(context, client, dates);
    return reply(view, view.state === "ready" ? 200 : view.state === "denied" ? 403 :
      view.state === "invalid_period" ? 400 : 503);
  } catch {
    return reply({ state: "unavailable" }, 503);
  }
}
