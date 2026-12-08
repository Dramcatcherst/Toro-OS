"use client";

import { FormEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

import { createBrowserSupabaseClient } from "@/lib/supabase/browser";

import { safeNextPath } from "./safe-next";
import { authFetch, withAuthBudget } from "./request-budget";

export function LoginForm({ dreamTeamAccess = false, nextPath }: { dreamTeamAccess?: boolean; nextPath: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const inFlight = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    setSubmitting(true);
    setError(null);

    try {
      if (dreamTeamAccess) {
        const { response, result } = await withAuthBudget(15_000, async signal => {
          const response = await authFetch(signal)("/api/auth/login", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ identifier: email.trim(), password, nextPath: safeNextPath(nextPath, { portalOnly: true }) }),
          });
          const result = await response.json();
          return { response, result };
        });
        if (!response.ok || result.ok !== true) {
          setError(result.error || "No pudimos verificar tu acceso.");
          return;
        }
        setPassword("");
        // Cookies are issued by the server. Start a new document so an earlier
        // anonymous Router Cache entry cannot survive a successful sign-in.
        window.location.replace(safeNextPath(result.nextPath, { portalOnly: true }));
        return;
      } else {
        const supabase = createBrowserSupabaseClient();
        const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (signInError) {
          setError("No pudimos entrar. Revisa tu correo y contraseña.");
          return;
        }
        router.replace(safeNextPath(nextPath));
      }
      setPassword("");
      router.refresh();
    } catch {
      setError("No pudimos completar la conexión. Conservamos lo que escribiste para que puedas volver a intentar.");
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  return (
    <form className="space-y-3" onSubmit={handleSubmit} aria-busy={submitting}>
      <label className="block space-y-1">
        <span className="text-sm font-medium">{dreamTeamAccess ? "Usuario o correo de DreamTeam" : "Correo"}</span>
        <input
          name="username"
          autoComplete="username"
          enterKeyHint="next"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={dreamTeamAccess ? "Tu usuario habitual" : "tu-correo@ejemplo.com"}
          className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-slate-950 caret-slate-950 outline-none focus:border-sky-500"
          onChange={(event) => setEmail(event.target.value)}
          required
          type={dreamTeamAccess ? "text" : "email"}
          disabled={submitting}
          maxLength={254}
          value={email}
        />
      </label>
      <label className="block space-y-1">
        <span className="text-sm font-medium">Contraseña</span>
        <span className="relative block">
        <input
          name="password"
          autoComplete="current-password"
          enterKeyHint="go"
          aria-describedby={capsLock ? "toro-caps-hint" : undefined}
          onKeyDown={event => setCapsLock(event.getModifierState("CapsLock"))}
          onKeyUp={event => setCapsLock(event.getModifierState("CapsLock"))}
          onBlur={() => setCapsLock(false)}
          className="min-h-11 w-full rounded-lg border border-slate-300 bg-white pl-3 pr-12 text-slate-950 caret-slate-950 outline-none focus:border-sky-500"
          onChange={(event) => setPassword(event.target.value)}
          required
          type={showPassword ? "text" : "password"}
          disabled={submitting}
          value={password}
          maxLength={128}
        />
        <button type="button" className="absolute inset-y-0 right-0 flex min-h-11 w-11 items-center justify-center text-slate-600"
          disabled={submitting}
          aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"} aria-pressed={showPassword}
          onClick={() => setShowPassword(value => !value)}>
          {showPassword ? <EyeOff aria-hidden="true" size={18} /> : <Eye aria-hidden="true" size={18} />}
        </button>
        </span>
      </label>
      {capsLock && <p id="toro-caps-hint" role="status" className="text-sm">Bloq Mayús está activado.</p>}
      {error ? <p className="text-sm text-amber-300" role="alert">{error}</p> : null}
      <button
        className="min-h-11 w-full rounded-lg bg-slate-950 px-4 font-semibold text-white disabled:opacity-50"
        disabled={submitting}
        type="submit"
      >
        {submitting ? "Entrando…" : "Entrar a TORO"}
      </button>
      <details className="rounded-lg border border-slate-600 px-3 text-sm">
        <summary className="flex min-h-11 cursor-pointer items-center font-medium">Ayuda de acceso</summary>
        <p className="mb-2">{dreamTeamAccess ? "Mismo usuario y contraseña. La sesión de este sitio se abre por separado." : "Usa tu correo de trabajo."}</p>
        {dreamTeamAccess && <a className="inline-flex min-h-11 items-center underline" href="https://dream-team-public.vercel.app/dreamteam/ingresar" target="_blank" rel="noopener noreferrer">Abrir DreamTeam ↗</a>}
      </details>
    </form>
  );
}
