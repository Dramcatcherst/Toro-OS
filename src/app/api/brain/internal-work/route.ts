import { publicDemoResponse } from "@/lib/server/public-demo";
import { NextResponse } from "next/server";

import { internalTask } from "@/features/actions/internal-task-server";
import { createToroInternalWork } from "@/features/actions/internal-work-server";

export async function POST(request: Request) {
  const demo = publicDemoResponse();
  if (demo) return demo;
  const body = await request.json().catch(() => null);
  if (body?.action === "task.createExecutive") return taskResponse(body);
  const result = await createToroInternalWork(body);

  switch (result.state) {
    case "created":
      return NextResponse.json(
        {
          state: result.state,
          externalWrite: false,
          canonicalWrite: "operations.tasks",
          task: result.task,
        },
        { status: 201 },
      );
    case "replayed":
      return NextResponse.json({
        state: result.state,
        externalWrite: false,
        canonicalWrite: "operations.tasks",
        task: result.task,
      });
    case "invalid":
      return NextResponse.json(result, { status: 400 });
    case "conflict":
      return NextResponse.json(result, { status: 409 });
    case "unauthenticated":
      return NextResponse.json(result, { status: 401 });
    case "forbidden":
      return NextResponse.json(result, { status: 403 });
    case "unavailable":
    default:
      return NextResponse.json(result, { status: 503 });
  }
}

const statuses: Record<string, number> = {
  created: 201, replayed: 200, read: 200, updated: 200, conflict: 409,
  invalid: 400, forbidden: 403, unauthenticated: 401, not_found: 404,
};

async function taskResponse(input: unknown) {
  const result = await internalTask(input).catch(() => ({ state: "unavailable" }));
  return NextResponse.json(result, {
    status: statuses[result.state] ?? 503, headers: { "Cache-Control": "private, no-store" },
  });
}

export async function GET(request: Request) {
  return publicDemoResponse() ?? taskResponse({ action: "task.read", id: new URL(request.url).searchParams.get("id") });
}

export async function PATCH(request: Request) {
  const demo = publicDemoResponse();
  if (demo) return demo;
  const body = await request.json().catch(() => null);
  if (!["task.revalidate", "task.claim", "task.start", "task.complete"].includes(body?.action))
    return NextResponse.json({ state: "invalid" }, { status: 400 });
  return taskResponse(body);
}
