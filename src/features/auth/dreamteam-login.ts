import "server-only";

import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { resolveToroContextWithSupabase, type ToroContextFailure } from "@/features/context/resolver";
import { isPortalDeployment } from "@/lib/server/public-demo";
import { getSupabasePublicConfig } from "@/lib/supabase/env";
import { safeNextPath } from "./safe-next";
import { authFetch, withAuthBudget } from "./request-budget";

const CANONICAL_ORIGIN = "https://abtyrbqlqbsastmridzp.supabase.co";
const COOKIE_NAME = /^sb-abtyrbqlqbsastmridzp-auth-token(?:\.[0-5])?$/;
const verificationCodes: Record<ToroContextFailure, string> = {
  auth_identity: "PV01", password_change: "PV02", session_transport: "PV03", session_policy: "PV04",
  role_transport: "PV05", role_shape: "PV06", organization_membership: "PV07", employee_context: "PV08",
  membership_source: "PV09", membership_transport: "PV10",
};
const input = z.object({
  identifier: z.string().trim().min(3).max(254).refine(value =>
    /^[a-zA-Z0-9._-]{3,64}$/.test(value) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)),
  password: z.string().min(1).max(128),
  otp: z.string().regex(/^[0-9]{6}$/).optional(),
  nextPath: z.unknown().optional().transform(value => safeNextPath(typeof value === "string" ? value : null, { portalOnly: true })),
}).strict();

function reply(error: string, status: number, retryAfter?: string) {
  return NextResponse.json({ error }, { status, headers: {
    "Cache-Control": "private, no-store, max-age=0",
    ...(retryAfter ? { "Retry-After": retryAfter } : {}),
  } });
}

async function limitedText(body: ReadableStream<Uint8Array> | null, maximum: number, signal: AbortSignal) {
  if (!body) throw new Error("missing_body");
  const reader = body.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  const cancel = () => { void reader.cancel().catch(() => {}); };
  signal.addEventListener("abort", cancel, { once: true });
  try {
    signal.throwIfAborted();
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > maximum) throw new Error("oversized_body");
      parts.push(chunk.value);
    }
    signal.throwIfAborted();
    return Buffer.concat(parts).toString("utf8");
  } finally { signal.removeEventListener("abort", cancel); cancel(); }
}

export async function dreamTeamLogin(request: Request) {
  if (!isPortalDeployment()) return reply("Acceso no disponible.", 404);
  if (request.method !== "POST" || request.headers.has("Next-Action") ||
      request.headers.get("origin") !== new URL(request.url).origin ||
      request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return reply("Solicitud de acceso no válida.", 403);
  }
  try {
    return await withAuthBudget(10_000, async signal => {
      let credentials: z.infer<typeof input>;
      try { credentials = input.parse(JSON.parse(await limitedText(request.body, 2048, signal))); }
      catch { signal.throwIfAborted(); return reply("Revisa el usuario y la contraseña.", 400); }
      const { url, publishableKey } = getSupabasePublicConfig();
      // The cookie and identity contracts below belong to this existing project.
      if (url.replace(/\/$/, "") !== CANONICAL_ORIGIN) throw new Error("identity_origin_mismatch");
      const upstream = await authFetch(signal)(CANONICAL_ORIGIN + "/functions/v1/toro-access-v1", {
        method: "POST", redirect: "error", cache: "no-store",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ identifier: credentials.identifier.toLowerCase(), password: credentials.password, otp: credentials.otp }),
      });
      if (upstream.status === 429) return reply("Demasiados intentos. Espera unos minutos.",429,"900");
      const result = JSON.parse(await limitedText(upstream.body, 24576, signal));
      if (upstream.status === 401 && result?.requiresOtp === true)
        return NextResponse.json({requiresOtp:true},{status:401,headers:{"Cache-Control":"private, no-store, max-age=0"}});
      if (upstream.status === 403 && result?.enrollmentRequired === true)
        return reply("Debes configurar el autenticador antes de entrar.",403);
      if ([400,401,403].includes(upstream.status)) return reply("No se pudo verificar tu acceso.",401);
      const fresh = z.object({ok:z.literal(true),userId:z.string().uuid(),access_token:z.string().min(1),refresh_token:z.string().min(1)}).strict().safeParse(result);
      if (!upstream.ok || !fresh.success) throw new Error("identity_unavailable");
      const jar = new Map<string,string>();
      const supabase = createServerClient(url, publishableKey, { global: { fetch: authFetch(signal) }, cookies: {
        getAll: () => [...jar].map(([name, value]) => ({ name, value })),
        setAll: cookies => cookies.forEach(({ name, value }) => {
          signal.throwIfAborted();
          if (COOKIE_NAME.test(name)) { if (value) jar.set(name, value); else jar.delete(name); }
        }),
      } });
      const login = await supabase.auth.setSession({
        access_token:fresh.data.access_token, refresh_token:fresh.data.refresh_token,
      });
      const user = login.data.user;
      if (!user || login.error || user.id !== fresh.data.userId || user.app_metadata?.force_password_change || !jar.size) {
        if (user) await supabase.auth.signOut({ scope:"local" });
        return reply("No se pudo validar la identidad.",401);
      }
      let verificationCode = "PV00";
      const context = await resolveToroContextWithSupabase(supabase, {}, undefined, code => {
        verificationCode = verificationCodes[code];
      });
      signal.throwIfAborted();
      if (!context || context.userId !== user.id || (!context.orgId && !context.requiresContextChoice)) {
        await supabase.auth.signOut({ scope: "local" });
        // Only a fixed diagnostic code; never log identity, provider errors or cookies.
        console.warn("[TORO portal login] verification failed", { code: verificationCode });
        return reply(`La contraseña fue aceptada, pero TORO no pudo validar la sesión. Referencia: ${verificationCode}.`, 403);
      }
      const response = NextResponse.json({ ok: true, nextPath: credentials.nextPath },
        { headers: { "Cache-Control": "private, no-store, max-age=0" } });
      const existingNames = new NextRequest(request.url, { headers: request.headers }).cookies.getAll().map(cookie => cookie.name);
      const options = { path: "/", secure: new URL(request.url).protocol === "https:", sameSite: "lax" as const,
        httpOnly: false, maxAge: 12 * 60 * 60 };
      for (const name of existingNames) if (COOKIE_NAME.test(name) && !jar.has(name)) {
        response.cookies.set(name, "", { ...options, maxAge: 0 });
      }
      for (const [name, value] of jar) response.cookies.set(name, value, options);
      return response;
    }, request.signal);
  } catch {
    // No provider payload, identifier, password, cookie or exception in logs/UI.
    return reply("TORO no pudo validar el acceso. Inténtalo de nuevo en unos minutos.", 503);
  }
}
