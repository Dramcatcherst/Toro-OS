"use client";

import { FormEvent, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

import { createBrowserSupabaseClient } from "@/lib/supabase/browser";

import { safeNextPath } from "./safe-next";
import { authFetch, withAuthBudget } from "./request-budget";
import styles from "./auth.module.css";
import { oauthConsentNextPath } from "./oauth-consent";

export function LoginForm({ direct=false, dreamTeamAccess = false, authorizationId }: { direct?: boolean; dreamTeamAccess?: boolean; authorizationId?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [changing, setChanging] = useState(false);
  const [replacement, setReplacement] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [changed, setChanged] = useState(false);
  const canChange = direct && dreamTeamAccess && !authorizationId;
  const change = canChange && changing;
  function switchMode(next: boolean) {
    setPassword("");
    setShowPassword(false);
    setReplacement("");
    setConfirmation("");
    setError(null);
    setChanged(false);
    setChanging(next);
  }
  const inFlight = useRef(false);
  const consentNextPath = oauthConsentNextPath(authorizationId);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    if (change && replacement !== confirmation) {
      setError("Las contraseñas nuevas no coinciden.");
      return;
    }
    if (change && (replacement.length < 12 || replacement === password)) {
      setError("Elige una contraseña diferente de al menos 12 caracteres.");
      return;
    }
    setChanged(false);
    setShowPassword(false);
    inFlight.current = true;
    setSubmitting(true);
    setError(null);
    const requested = searchParams.getAll("next");
    const nextPath = safeNextPath(requested.length === 1 ? requested[0] : null, { portalOnly: dreamTeamAccess, browserNavigation: true });

    try {
      if (dreamTeamAccess) {
        const { response, result } = await withAuthBudget(15_000, async signal => {
          const response = await authFetch(signal)(change ? "/api/auth/password" : "/api/auth/login", {
            method: "POST", headers: { "Content-Type": "application/json", ...(change ? {"x-toro-action":"change-password"} : {}) },
            body: JSON.stringify({ identifier: email.trim(), password, ...(change ? { newPassword: replacement } : { nextPath: consentNextPath ?? nextPath }) }),
          });
          const result = await response.json();
          return { response, result };
        });
        if (change) {
          if (response.ok && result.changed === true) {
            switchMode(false);
            setChanged(true);
          } else {
            setError(result.error || "No pudimos confirmar el cambio. Verifica tu acceso antes de repetirlo.");
          }
          return;
        }
        if (!response.ok || result.ok !== true) {
          setError(result.error || "No pudimos verificar tu acceso.");
          return;
        }
        setPassword("");
        // Cookies are issued by the server. Start a new document so an earlier
        // anonymous Router Cache entry cannot survive a successful sign-in.
        window.location.replace(consentNextPath ?? safeNextPath(result.nextPath, { portalOnly: true, browserNavigation: true }));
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
      setError(change ? "No pudimos confirmar el cambio. Intenta entrar con la nueva contraseña antes de repetirlo." : "No pudimos conectar para iniciar sesión. Inténtalo de nuevo.");
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  return (
    <form method="post" className={styles.form} onSubmit={handleSubmit} aria-busy={submitting} aria-describedby={error ? "login-error" : undefined}>
      {change && <h2>Cambiar mi contraseña</h2>}
      {changed && <p role="status">Contraseña actualizada. Entra con tu nueva contraseña.</p>}
      {direct && !changed && searchParams.getAll("localOnly").includes("1") &&
        <p role="status">Cerraste la sesión en este navegador. No pudimos confirmar el cierre en el servidor.</p>}
      <label className={styles.field}>
        <span className={styles.fieldLabel}>{dreamTeamAccess ? "Usuario o correo" : "Correo"}</span>
        <input
          name="identifier"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={direct ? "Usuario interno o correo" : dreamTeamAccess ? "Tu usuario habitual" : "tu-correo@ejemplo.com"}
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
        <span className={styles.fieldLabel}>{change ? "Contraseña actual" : "Contraseña"}</span>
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
      {change && <>
        <label className={styles.field}>
          <span className={styles.fieldLabel}>Nueva contraseña · mínimo 12 caracteres</span>
          <input type="password" autoComplete="new-password" className={styles.input} required
            minLength={12} maxLength={128} disabled={submitting} value={replacement}
            onChange={event => setReplacement(event.target.value)} />
        </label>
        <label className={styles.field}>
          <span className={styles.fieldLabel}>Repite la nueva contraseña</span>
          <input type="password" autoComplete="new-password" className={styles.input} required
            minLength={12} maxLength={128} disabled={submitting} value={confirmation}
            onChange={event => setConfirmation(event.target.value)} />
        </label>
      </>}
      {error ? <p id="login-error" className={styles.error} role="alert">{error}</p> : null}
      <button
        className={styles.primaryAction}
        disabled={submitting}
        type="submit"
      >
        {change ? (submitting ? "Guardando…" : "Guardar contraseña") : (submitting ? "Entrando…" : "Entrar a TORO")}
      </button>
      {canChange && <button type="button" disabled={submitting} className={styles.secondaryAction}
        onClick={() => switchMode(!change)}>{change ? "Volver al acceso" : "Cambiar mi contraseña"}</button>}
      <details className={styles.help}>
        <summary>Ayuda para entrar o recuperar el acceso</summary>
        <p>{direct ? "Usa tu correo o usuario interno. Si olvidaste la contraseña o tu cuenta exige un cambio obligatorio, pide a administración que verifique tu identidad. Nunca compartas tu contraseña." : dreamTeamAccess ? "Usa el mismo usuario y contraseña. Si debes actualizar tu acceso, completa el proceso en DreamTeam y vuelve aquí. Cada sitio conserva su sesión." : "Usa tu correo de trabajo. Si no puedes entrar, solicita ayuda al administrador de tu cuenta."}</p>
        {!direct && dreamTeamAccess ? <a href="https://dream-team-public.vercel.app/dreamteam/ingresar" target="_blank" rel="noopener noreferrer">Abrir acceso de DreamTeam ↗</a> : null}
      </details>
    </form>
  );
}
