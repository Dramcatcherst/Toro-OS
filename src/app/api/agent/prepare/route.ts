import { publicDemoResponse } from "@/lib/server/public-demo";
import { NextResponse } from "next/server";
import { evaluatePolicy } from "@/lib/policy-engine";

export async function POST(request: Request) {
  const demo = publicDemoResponse();
  if (demo) return demo;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid policy input." }, { status: 400 });
  }
  const action = body.action === undefined ? "draft_business_recommendation" : body.action;
  const decision = evaluatePolicy({
    action,
    actionLevel: body.actionLevel === undefined ? "draft" : body.actionLevel,
    risk: body.risk === undefined ? "High" : body.risk,
    externalImpact: body.externalImpact === undefined ? true : body.externalImpact,
  });

  return NextResponse.json({
    mode: "prepare_only",
    externalWrite: false,
    decision,
    draft: {
      title: body.title ?? "Prepared TORO agent output",
      summary: "This is a guarded draft. It can be reviewed, edited and queued, but not executed externally in v0.3.",
      nextAction: decision.approval === "Blocked" ? "Revise action scope." : "Route to approval queue.",
    },
  });
}
