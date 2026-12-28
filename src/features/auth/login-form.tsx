"use client";

import { FormEvent, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

import { createBrowserSupabaseClient } from "@/lib/supabase/browser";

import { safeNextPath } from "./safe-next";
import { authFetch, withAuthBudget } from "./request-budget";
import styles from "./auth.module.css";
import { oauthConsentNextPath } from "./oauth-consent";

export function LoginForm({ dreamTeamAccess = false, authorizationId }: { dreamTeamAccess?: boolean; authorizationId?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [needsOtp, setNeedsOtp] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const inFlight = useRef(false);
  const consentNextPath = oauthConsentNextPath(authorizationId);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    setSubmitting(true);
    setError(null);
    const requested = searchParams.getAll("next");
    const nextPath = safeNextPath(requested.length === 1 ? requested[0] : null, { portalOnly: dreamTeamAccess });

    try {
      if (dreamTeamAccess) {
        const { response, result } = await withAuthBudget(15_000, async signal => {
          const response = await authFetch(signal)("/api/auth/login", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ identifier: email.trim(), password, otp: needsOtp ? otp : undefined, nextPath: consentNextPath ?? nextPath }),
          });
          const result = await response.json();
          return { response, result };
        });
        setOtp("");
        if (response.status === 401 && result.requiresOtp === true) {
          setNeedsOtp(true);
          return;
        }
        if (!response.ok || result.ok !== true) {
          setError(result.error || "No pudimos verificar tu acceso.");
          return;
        }
        setPassword("");
        // Cookies are issued by the server. Start a new document so an earlier
        // anonymous Router Cache entry cannot survive a successful sign-in.
        window.location.replace(consentNextPath ?? safeNextPath(result.nextPath, { portalOnly: true }));
        return;
      } else {
        const supabase = createBrowserSupabaseClient();
        const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (signInError) {
          setError("No pudimos entrar. Revisa tu correo y contraseña.");
          return;
        }
        if (consentNextPath) {
          setPassword("");
          window.location.replace(consentNextPath);
          return;
        }
        router.replace(nextPath);
      }
      setPassword("");
      router.refresh();
    } catch {
      setError("No pudimos conectar para iniciar sesión. Inténtalo de nuevo.");
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} aria-busy={submitting} aria-describedby={error ? "login-error" : undefined}>
      <label className={styles.field}>
        <span className={styles.fieldLabel}>{dreamTeamAccess ? "Usuario o correo" : "Correo"}</span>
        <input
          name="identifier"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={dreamTeamAccess ? "Tu usuario habitual" : "tu-correo@ejemplo.com"}
          className={styles.input}
          onChange={(event) => setEmail(event.target.value)}
          required
          type={dreamTeamAccess ? "text" : "email"}
          disabled={submitting}
          maxLength={254}
          value={email}
        />
      </label>
      <label className={styles.field}>
        <span className={styles.fieldLabel}>Contraseña</span>
        <span className={styles.passwordField}>
        <input
          name="password"
          autoComplete="current-password"
          className={styles.input}
          onChange={(event) => setPassword(event.target.value)}
          required
          type={showPassword ? "text" : "password"}
          disabled={submitting}
          value={password}
          maxLength={128}
        />
        <button type="button" className={styles.reveal}
          disabled={submitting}
          aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"} aria-pressed={showPassword}
          onClick={() => setShowPassword(value => !value)}>
          {showPassword ? <EyeOff aria-hidden="true" size={18} /> : <Eye aria-hidden="true" size={18} />}
        </button>
        </span>
      </label>
      {dreamTeamAccess && needsOtp && <label className={styles.field}>
        <span className={styles.fieldLabel}>Código de tu aplicación de autenticación</span>
        <input className={styles.input} autoComplete="one-time-code" type="text" inputMode="numeric"
          pattern="[0-9]{6}" maxLength={6} required disabled={submitting} value={otp}
          onChange={event => setOtp(event.target.value)} />
        <button type="button" disabled={submitting} onClick={() => {
          setOtp(""); setNeedsOtp(false); setPassword(""); setError(null);
        }}>Volver al ingreso</button>
      </label>}
      {error ? <p id="login-error" className={styles.error} role="alert">{error}</p> : null}
      <button
        className={styles.primaryAction}
        disabled={submitting}
        type="submit"
      >
        {submitting ? "Entrando…" : "Entrar a TORO"}
      </button>
      <details className={styles.help}>
        <summary>Ayuda para entrar o recuperar el acceso</summary>
        <p>{dreamTeamAccess ? "Si no puedes entrar, solicita ayuda al administrador de TORO." : "Usa tu correo de trabajo. Si no puedes entrar, solicita ayuda al administrador de tu cuenta."}</p>
      </details>
    </form>
  );
}
