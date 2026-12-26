"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

import { createBrowserSupabaseClient } from "@/lib/supabase/browser";
import { LoginForm } from "./login-form";
import {
  decideOAuthConsent, loadOAuthConsent, parseAuthorizationId, parseOAuthConsentBinding,
  type ConsentDecision, type ConsentState, type OAuthConsentBinding,
} from "./oauth-consent";

const scopeLabels: Record<string, string> = {
  openid: "Identificar tu cuenta", email: "Consultar tu correo",
  profile: "Consultar tu perfil", phone: "Consultar tu teléfono",
};
const messages = {
  invalid: "Esta solicitud de conexión no es válida. Abre una nueva conexión desde la aplicación.",
  expired: "Esta solicitud venció o ya no está disponible. Abre una nueva conexión desde la aplicación.",
  unavailable: "No pudimos verificar la conexión. Inténtalo de nuevo en unos minutos.",
  callback_unverified: "No pudimos verificar el regreso a la aplicación. La configuración de esta conexión necesita revisión.",
  session_changed: "Tu sesión cambió. Vuelve a entrar antes de conectar la aplicación.",
  already_started: "Esta solicitud de conexión ya se inició. Abre una conexión nueva desde ChatGPT para continuar.",
};

type LoadedConsent = ConsentState | { status: "already_started" };
// Memory belongs to this document only. Retain identifiers, never codes, return
// URLs or resolved results. Do not evict an ID that Supabase may have consumed.
const attemptedAuthorizations = new Set<string>();
const maxAuthorizationAttempts = 32;

function startConsentLoad(authorizationId: string, configuredBinding: OAuthConsentBinding | null): Promise<LoadedConsent> {
  const binding = parseOAuthConsentBinding(configuredBinding);
  if (!binding) return Promise.resolve({ status: "callback_unverified" });
  const key = `${binding.issuer}:${authorizationId}`;
  if (attemptedAuthorizations.has(key) || attemptedAuthorizations.size >= maxAuthorizationAttempts) {
    return Promise.resolve({ status: "already_started" });
  }
  attemptedAuthorizations.add(key);
  return Promise.resolve().then(() =>
    loadOAuthConsent(createBrowserSupabaseClient().auth, authorizationId, binding),
  ).then(result => {
    // No authorization GET was issued when there was no authenticated session.
    if (result.status === "login") attemptedAuthorizations.delete(key);
    return result;
  }).catch(() => ({ status: "unavailable" as const }));
}

function ConsentMessage({ status }: { status: keyof typeof messages }) {
  return <div className="space-y-3">
    <p className="text-sm" role="alert">{messages[status]}</p>
    <a href="/login" className="inline-flex min-h-11 items-center underline">Volver al acceso de TORO</a>
  </div>;
}

export function LoginAccess({ direct=false, dreamTeamAccess = false, binding = null }: { direct?: boolean; dreamTeamAccess?: boolean; binding?: OAuthConsentBinding | null }) {
  const searchParams = useSearchParams();
  const ids = searchParams.getAll("authorization_id");
  if (!ids.length) return <LoginForm direct={direct} dreamTeamAccess={dreamTeamAccess} />;
  const authorizationId = ids.length === 1 ? parseAuthorizationId(ids[0]) : null;
  if (!authorizationId) return <ConsentMessage status="invalid" />;
  if (!parseOAuthConsentBinding(binding)) return <ConsentMessage status="callback_unverified" />;
  return <OAuthConsentPanel key={`${authorizationId}:${binding!.clientId}:${binding!.redirectUri}:${binding!.issuer}`}
    direct={direct} authorizationId={authorizationId} dreamTeamAccess={dreamTeamAccess} binding={binding} />;
}

export function OAuthConsentPanel({ direct=false, authorizationId, dreamTeamAccess, binding = null }: { authorizationId: string; direct?: boolean; dreamTeamAccess?: boolean; binding?: OAuthConsentBinding | null }) {
  const [state, setState] = useState<Exclude<LoadedConsent, { status: "redirect" }> | { status: "loading" | "redirecting" }>({ status: "loading" });
  const [busy, setBusy] = useState(false);
  const pending = useRef<Promise<LoadedConsent> | null>(null);
  const inFlight = useRef(false);
  const mounted = useRef(false);
  const navigated = useRef(false);

  useEffect(() => {
    let active = true;
    mounted.current = true;
    // StrictMode reuses this attempt. A genuine remount cannot repeat the
    // consumable GET; it must recover through a new authorization request.
    if (!pending.current) pending.current = startConsentLoad(authorizationId, binding);
    void pending.current.then(result => {
      if (!active || navigated.current) return;
      if (result.status === "redirect") {
        navigated.current = true;
        setState({ status: "redirecting" });
        try { window.location.replace(result.url); }
        catch { setState({ status: "unavailable" }); }
      } else setState(result);
    });
    return () => { active = false; mounted.current = false; };
  }, [authorizationId, binding]);

  async function decide(decision: ConsentDecision) {
    if (inFlight.current || !mounted.current || navigated.current || state.status !== "ready") return;
    inFlight.current = true;
    setBusy(true);
    try {
      const result = await decideOAuthConsent(createBrowserSupabaseClient().auth, state.details, decision, binding);
      if (!mounted.current) return;
      if (result.status === "redirect") {
        if (navigated.current) return;
        navigated.current = true;
        setState({ status: "redirecting" });
        window.location.replace(result.url);
      } else setState(result);
    } catch {
      if (mounted.current) setState({ status: "unavailable" });
    } finally {
      // A consent POST may already have consumed the request even if its
      // response was lost. Never re-enable an old decision callback.
      if (mounted.current) setBusy(false);
    }
  }

  if (state.status === "loading" || state.status === "redirecting") {
    return <p className="text-sm" role="status">{state.status === "loading" ? "Verificando conexión…" : "Regresando a la aplicación…"}</p>;
  }
  if (state.status === "login") return <div className="space-y-3">
    <p className="text-sm">Entra para revisar la solicitud de conexión.</p>
    <LoginForm direct={direct} dreamTeamAccess={dreamTeamAccess} authorizationId={authorizationId} />
  </div>;
  if (state.status !== "ready") return <ConsentMessage status={state.status} />;

  return <section className="space-y-3" aria-labelledby="consent-title" aria-busy={busy}>
    <h2 id="consent-title" className="text-lg font-semibold">Conectar con {state.details.clientName}</h2>
    <p className="break-words text-sm">Cuenta: <strong>{state.details.email}</strong></p>
    {state.details.scopes.length > 0 ? <div className="space-y-1 text-sm">
      <p>La aplicación solicita:</p>
      <ul className="list-disc space-y-1 pl-5">
        {state.details.scopes.map(scope => <li key={scope} className="break-words">{scopeLabels[scope] ?? scope}</li>)}
      </ul>
    </div> : <p className="text-sm">La aplicación solicita conectar tu cuenta.</p>}
    <p className="text-sm">TORO comprobará tus permisos de negocio en cada consulta. Después continuarás en ChatGPT.</p>
    <div className="flex flex-wrap gap-2" role="group" aria-label="Decisión de conexión">
      <button type="button" className="min-h-12 rounded-lg bg-slate-950 px-4 font-semibold text-white disabled:opacity-50"
        disabled={busy} onClick={() => decide("approve")}>Autorizar conexión</button>
      <button type="button" className="min-h-12 rounded-lg border border-slate-400 px-4 font-semibold disabled:opacity-50"
        disabled={busy} onClick={() => decide("deny")}>Rechazar</button>
    </div>
    {busy ? <p role="status" className="text-sm">Guardando tu decisión…</p> : null}
  </section>;
}
