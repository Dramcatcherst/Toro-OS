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
  return NextResponse.json({
    mode: "read_only",
    externalWrite: false,
    decision: evaluatePolicy({
      action: body.action === undefined ? "draft" : body.action,
      actionLevel: body.actionLevel === undefined ? "draft" : body.actionLevel,
      risk: body.risk === undefined ? "Medium" : body.risk,
      externalImpact: body.externalImpact === undefined ? false : body.externalImpact,
    }),
  });
}
