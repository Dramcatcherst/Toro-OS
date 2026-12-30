import { NextResponse } from "next/server";
import { isPortalDeployment } from "@/lib/server/public-demo";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { portalV3State } from "@/features/auth/portal-v3";
import { portalSessionAllowed } from "@/features/auth/portal-session";

const reply = (state: string, status: number) => NextResponse.json({state}, {status,headers:{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
export async function POST(request: Request) {
  // Permanently retire password forwarding. Do not parse or transmit old credentials.
  if (request.body !== null) return reply("legacy_login_retired", 410);
  if (!isPortalDeployment() || request.headers.get("origin") !== "https://toro.dreamcatcherhotel.com") return reply("denied",403);
  try {
    const client = await createServerSupabaseClient();
    const state = await portalV3State(client);
    if (state !== "verified") return reply(state, state === "unavailable" ? 503 : 403);
    if (!await portalSessionAllowed(client)) return reply("denied",403);
    return reply("verified",200);
  } catch { return reply("unavailable",503); }
}
