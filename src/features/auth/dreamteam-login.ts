import "server-only";
import { createHmac } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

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
      const secret = process.env.AUTH_FINGERPRINT_SECRET;
      const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
      if (!secret || !key) throw new Error("missing_server_config");
      const server = createClient(CANONICAL_ORIGIN, key, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
        global: { fetch: authFetch(signal) },
      });
      const id = credentials.identifier.toLowerCase();
      const emailLogin = id.includes("@");
      const fingerprint = (value: string) => createHmac("sha256", secret).update(value.trim().toLowerCase()).digest("hex");
      const network = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()
        || request.headers.get("x-real-ip") || "unknown";
      const hashes = { p_subject_hash: fingerprint((emailLogin ? "email:" : "username:") + id),
        p_network_hash: fingerprint(network) };
      async function record(outcome: "blocked" | "invalid" | "success") {
        const { error } = await server.rpc("record_login_attempt", { ...hashes, p_outcome: outcome });
        if (error) throw new Error("audit_unavailable");
      }
      const rate = await server.rpc("check_login_rate_limit", hashes);
      if (rate.error || rate.data?.allowed !== true) {
        await record("blocked");
        return reply("Demasiados intentos. Espera unos minutos.", 429, "900");
      }
      let email: string | undefined = emailLogin ? id : undefined;
      let expectedId: string | undefined;
      if (!emailLogin) {
        const row = await server.from("app_users").select("id").eq("username", id).eq("status", "active").maybeSingle();
        if (row.error) throw new Error("directory_unavailable");
        if (row.data?.id) {
          expectedId = String(row.data.id);
          const owner = await server.auth.admin.getUserById(expectedId);
          if (!owner.error && owner.data.user?.id === expectedId) email = owner.data.user.email;
        }
      }
      const jar = new Map<string,string>();
      const supabase = createServerClient(url, publishableKey, { global: { fetch: authFetch(signal) }, cookies: {
        getAll: () => [...jar].map(([name, value]) => ({ name, value })),
        setAll: cookies => cookies.forEach(({ name, value }) => {
          signal.throwIfAborted();
          if (COOKIE_NAME.test(name)) { if (value) jar.set(name, value); else jar.delete(name); }
        }),
      } });
      const login = email ? await supabase.auth.signInWithPassword({ email, password: credentials.password }) : null;
      const user = login?.data.user;
      if (!user || login?.error || (expectedId && user.id !== expectedId) || user.app_metadata?.force_password_change || !jar.size) {
        if (user) await supabase.auth.signOut({ scope: "local" });
        await record("invalid");
        return reply("Usuario o contraseña incorrectos, o acceso no habilitado.", 401);
      }
      const mfa = supabase.auth.mfa;
      const level = await mfa.getAuthenticatorAssuranceLevel();
      const privileged = await server.from("user_roles").select("roles!inner(code)")
        .eq("user_id", user.id).eq("status", "active").is("revoked_at", null)
        .in("roles.code", ["ADMIN","RRHH","GERENCIA","CONTABILIDAD"]).limit(1);
      const required = user.app_metadata?.toro_role === "FOUNDER" ||
        user.app_metadata?.mfa_required === true || Boolean(privileged.data?.length);
      const refuse = async (message: string, status: number) => {
        await supabase.auth.signOut({ scope: "local" });
        await record("invalid");
        return reply(message, status);
      };
      if (privileged.error || !Array.isArray(privileged.data) || level.error || !level.data?.currentLevel || !level.data.nextLevel) {
        return refuse("No se pudo verificar la seguridad de la cuenta.", 503);
      }
      if (required || level.data.nextLevel === "aal2" || credentials.otp) {
        const factors = await mfa.listFactors();
        const factor = factors.data?.totp.find(item => item.status === "verified");
        if (factors.error || !factor) return refuse("Debes configurar el autenticador antes de entrar.", 403);
        if (!credentials.otp) {
          await supabase.auth.signOut({ scope: "local" });
          await record("invalid");
          return NextResponse.json({ requiresOtp: true }, { status: 401,
            headers: { "Cache-Control": "private, no-store, max-age=0" } });
        }
        const checked = await mfa.challengeAndVerify({ factorId: factor.id, code: credentials.otp });
        if (checked.error) return refuse("Código incorrecto o vencido.", 401);
        const verified = await mfa.getAuthenticatorAssuranceLevel();
        if (verified.error || verified.data?.currentLevel !== "aal2" || !jar.size) {
          return refuse("No se pudo confirmar el segundo factor.", 403);
        }
      }
      let verificationCode = "PV00";
      const context = await resolveToroContextWithSupabase(supabase, {}, undefined, code => {
        verificationCode = verificationCodes[code];
      });
      signal.throwIfAborted();
      if (!context || context.userId !== user.id || (!context.orgId && !context.requiresContextChoice)) {
        await supabase.auth.signOut({ scope: "local" });
        await record("invalid");
        // Only a fixed diagnostic code; never log identity, provider errors or cookies.
        console.warn("[TORO portal login] verification failed", { code: verificationCode });
        return reply(`La contraseña fue aceptada, pero TORO no pudo validar la sesión. Referencia: ${verificationCode}.`, 403);
      }
      await record("success");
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
