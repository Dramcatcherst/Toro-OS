import { createHmac } from "node:crypto";
import "server-only";
import { acceptsPasswordChange, directAccessEnabled, CANONICAL_ORIGIN } from "./direct-access";

import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { resolveToroContextWithSupabase, type ToroContextFailure } from "@/features/context/resolver";
import { isPortalDeployment } from "@/lib/server/public-demo";
import { getSupabasePublicConfig } from "@/lib/supabase/env";
import { safeNextPath } from "./safe-next";
import { authFetch, withAuthBudget } from "./request-budget";

// A fresh sign-in through the existing identity authority. Never forward an
// existing browser session or accept a caller-supplied provider/destination.
export const DREAMTEAM_LOGIN_ENDPOINT = "https://dream-team-public.vercel.app/dreamteam/api/auth/login";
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

const replacement = input.extend({ newPassword: z.string().min(12).max(128) })
  .refine(value => value.password !== value.newPassword);

export function dreamTeamLogin(request: Request) {
  return authenticate(request, false);
}

export async function changePortalPassword(request: Request) {
  if (!acceptsPasswordChange(request)) return reply("Cambio no disponible.", 403);
  return authenticate(request, true);
}

async function authenticate(request: Request, change: boolean) {
  if (!isPortalDeployment()) return reply("Acceso no disponible.", 404);
  if (request.method !== "POST" || request.headers.has("Next-Action") ||
      request.headers.get("origin") !== new URL(request.url).origin ||
      request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return reply("Solicitud de acceso no válida.", 403);
  }
  try {
    return await withAuthBudget(10_000, async signal => {
      let credentials: z.infer<typeof input> & { newPassword?: string };
      try { credentials = (change ? replacement : input).parse(JSON.parse(await limitedText(request.body, 2048, signal))); }
      catch { signal.throwIfAborted(); return reply("Revisa el usuario y la contraseña.", 400); }
      const { url, publishableKey } = getSupabasePublicConfig();
      // The cookie and identity contracts below belong to this existing project.
      if (url.replace(/\/$/, "") !== CANONICAL_ORIGIN) throw new Error("identity_origin_mismatch");
      const provider = process.env.TORO_LOGIN_PROVIDER ?? "dreamteam";
      if(provider!=="dreamteam" && provider!=="supabase") return reply("Proveedor de acceso no disponible.",503);
      if((change && provider!=="supabase") || (provider==="supabase" && !directAccessEnabled()))return reply("Acceso no disponible.",503);
      let jar=new Map<string,string>();
      let expectedUser:string|undefined;
      if(provider==="dreamteam"){
        const upstream = await authFetch(signal)(DREAMTEAM_LOGIN_ENDPOINT, {
          method: "POST", redirect: "error", cache: "no-store",
          headers: { "Content-Type": "application/json", "User-Agent": "TORO-Portal-Identity/1" },
          body: JSON.stringify({ identifier: credentials.identifier, password: credentials.password, nextPath: "/" }),
        });
        if (upstream.status === 429) {
          const seconds = upstream.headers.get("retry-after");
          return reply("Demasiados intentos. Espera unos minutos.", 429,
            seconds && /^\d{1,4}$/.test(seconds) ? seconds : "900");
        }
        if (upstream.status === 400 || upstream.status === 401 || upstream.status === 403) {
          return reply("Usuario o contraseña incorrectos, o acceso no habilitado.", 401);
        }
        if (!upstream.ok) throw new Error("identity_unavailable");
        const result = JSON.parse(await limitedText(upstream.body, 2048, signal));
        if (result?.ok !== true || result.nextPath !== "/") {
          return reply("Completa la actualización de tu acceso en DreamTeam y vuelve aquí.", 403);
        }
        const setCookies = upstream.headers.getSetCookie();
        if (setCookies.length > 8 || setCookies.join("").length > 24_000) throw new Error("cookie_limit");
        const cookieHeaders = new Headers();
        setCookies.forEach(value => cookieHeaders.append("set-cookie", value));
        jar = new Map(new NextResponse(null, { headers: cookieHeaders }).cookies.getAll()
          .filter(cookie => COOKIE_NAME.test(cookie.name) && cookie.value).map(cookie => [cookie.name, cookie.value]));
        if (!jar.size) throw new Error("missing_identity_cookie");
      }
      const supabase = createServerClient(url, publishableKey, { global: { fetch: authFetch(signal) }, cookies: {
        getAll: () => [...jar].map(([name, value]) => ({ name, value })),
        setAll: cookies => cookies.forEach(({ name, value }) => {
          signal.throwIfAborted();
          if (COOKIE_NAME.test(name)) { if (value) jar.set(name, value); else jar.delete(name); }
        }),
      } });
      let discardSession = false;
      try {
        if(provider==="supabase"){
          const secret=process.env.AUTH_FINGERPRINT_SECRET;
          if(!secret || secret.length<32) return reply("Acceso no disponible.",503);
          const hash=(v:string)=>createHmac("sha256",secret).update(v.trim().toLowerCase()).digest("hex");
          const id=credentials.identifier.toLowerCase();
          const email=id.includes("@")?id:id+"@dreamteam.internal";
          // Trust only the hosting platform's verified ingress in the pilot.
          const network=request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
          if(!network)return reply("Acceso no disponible.",503);
          const keys={p_subject_hash:hash(email),p_network_hash:hash(network)};
          const check=await supabase.rpc("check_login_rate_limit",keys);
          if(check.error || check.data?.allowed!==true)return reply("Espera antes de volver a intentar.",429,"900");
          const {data,error}=await supabase.auth.signInWithPassword({email,password:credentials.password});
          const valid=!error && !!data.user?.id && jar.size>0;
          discardSession = valid;
          const log=await supabase.rpc("record_login_attempt",{...keys,p_outcome:valid?"success":"invalid"});
          if(log.error)return reply("Acceso no disponible.",503);
          if(!valid || !data.user)return reply("Usuario o contraseña incorrectos, o acceso no habilitado.",401);
          if(data.user.app_metadata?.force_password_change) {
            return reply("Tu cuenta requiere un cambio obligatorio. Solicita la actualización a administración.",403);
          }
          expectedUser=data.user.id;
        }
        // Validate against Auth, active roles and the shared session policy
        // before making any provider cookie usable on this host.
        let verificationCode = "PV00";
        const context = await resolveToroContextWithSupabase(supabase, {}, undefined, code => {
          verificationCode = verificationCodes[code];
        });
        signal.throwIfAborted();
        if (!context || (expectedUser && context.userId!==expectedUser) || (!context.orgId && !context.requiresContextChoice)) {
          // Only a fixed diagnostic code; never log identity, provider errors or cookies.
          console.warn("[TORO portal login] verification failed", { code: verificationCode });
          return reply(`La contraseña fue aceptada, pero TORO no pudo validar la sesión. Referencia: ${verificationCode}.`, 403);
        }
        if (change) {
          if (!credentials.newPassword || !expectedUser) return reply("Cambio no disponible.", 403);
          const result = await supabase.auth.updateUser({
            current_password: credentials.password, password: credentials.newPassword,
          });
          signal.throwIfAborted();
          if (result.error || result.data.user?.id !== expectedUser) {
            return reply("No pudimos confirmar el cambio. Revisa la contraseña o solicita ayuda a administración.", 400);
          }
          return NextResponse.json({ changed: true }, { headers: { "Cache-Control": "private, no-store, max-age=0" } });
        }
        const response = NextResponse.json({ ok: true, nextPath: credentials.nextPath === "/my-toro" && process.env.TORO_PORTAL_V18_ENABLED === "true" ? "/portal-v18" : credentials.nextPath },
          { headers: { "Cache-Control": "private, no-store, max-age=0" } });
        const existingNames = new NextRequest(request.url, { headers: request.headers }).cookies.getAll().map(cookie => cookie.name);
        const options = { path: "/", secure: new URL(request.url).protocol === "https:", sameSite: "lax" as const,
          httpOnly: false, maxAge: 12 * 60 * 60 };
        for (const name of existingNames) if (COOKIE_NAME.test(name) && !jar.has(name)) {
          response.cookies.set(name, "", { ...options, maxAge: 0 });
        }
        for (const [name, value] of jar) response.cookies.set(name, value, options);
        discardSession = false;
        return response;
      } finally {
        // The temporary reauthentication session is never returned to the browser.
        if (discardSession) await supabase.auth.signOut({ scope: "local" }).catch(() => undefined);
      }
    }, request.signal);
  } catch {
    // No provider payload, identifier, password, cookie or exception in logs/UI.
    if (change) return reply("No pudimos confirmar el cambio. Prueba la nueva contraseña antes de repetirlo.", 503);
    return reply(process.env.TORO_LOGIN_PROVIDER==="supabase"?"Servicio de acceso no disponible.":"DreamTeam no respondió. Inténtalo de nuevo en unos minutos.", 503);
  }
}
