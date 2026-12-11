"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

import { createBrowserSupabaseClient } from "@/lib/supabase/browser";
import { LoginForm } from "./login-form";
import {
  decideOAuthConsent, loadOAuthConsent, parseAuthorizationId,
  type ConsentDecision, type ConsentState,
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
};

function ConsentMessage({ status }: { status: keyof typeof messages }) {
  return <div className="space-y-3">
    <p className="text-sm" role="alert">{messages[status]}</p>
    <a href="/login" className="inline-flex min-h-11 items-center underline">Volver al acceso de TORO</a>
  </div>;
}

export function LoginAccess({ dreamTeamAccess = false }: { dreamTeamAccess?: boolean }) {
  const searchParams = useSearchParams();
  const ids = searchParams.getAll("authorization_id");
  if (!ids.length) return <LoginForm dreamTeamAccess={dreamTeamAccess} />;
  const authorizationId = ids.length === 1 ? parseAuthorizationId(ids[0]) : null;
  if (!authorizationId) return <ConsentMessage status="invalid" />;
  return <OAuthConsentPanel key={authorizationId} authorizationId={authorizationId} dreamTeamAccess={dreamTeamAccess} />;
}

export function OAuthConsentPanel({ authorizationId, dreamTeamAccess }: { authorizationId: string; dreamTeamAccess?: boolean }) {
  const [state, setState] = useState<ConsentState | { status: "loading" | "redirecting" }>({ status: "loading" });
  const [busy, setBusy] = useState(false);
  const pending = useRef<Promise<ConsentState> | null>(null);
  const inFlight = useRef(false);
  const mounted = useRef(false);

  useEffect(() => {
    let active = true;
    mounted.current = true;
    // React may replay effects. Reuse this component's bounded SDK request;
    // the route keys the component by authorization ID when the URL changes.
    if (!pending.current) pending.current = Promise.resolve().then(() =>
      loadOAuthConsent(createBrowserSupabaseClient().auth, authorizationId),
    ).catch(() => ({ status: "unavailable" as const }));
    void pending.current.then(result => { if (active) setState(result); });
    return () => { active = false; mounted.current = false; };
  }, [authorizationId]);

  async function decide(decision: ConsentDecision) {
    if (inFlight.current || state.status !== "ready") return;
    inFlight.current = true;
    setBusy(true);
    try {
      const result = await decideOAuthConsent(createBrowserSupabaseClient().auth, state.details, decision);
      if (!mounted.current) return;
      if (result.status === "redirect") {
        setState({ status: "redirecting" });
        window.location.replace(result.url);
      } else setState(result);
    } catch {
      if (mounted.current) setState({ status: "unavailable" });
    } finally {
      inFlight.current = false;
      if (mounted.current) setBusy(false);
    }
  }

  if (state.status === "loading" || state.status === "redirecting") {
    return <p className="text-sm" role="status">{state.status === "loading" ? "Verificando conexión…" : "Regresando a la aplicación…"}</p>;
  }
  if (state.status === "login") return <div className="space-y-3">
    <p className="text-sm">Entra para revisar la solicitud de conexión.</p>
    <LoginForm dreamTeamAccess={dreamTeamAccess} authorizationId={authorizationId} />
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
