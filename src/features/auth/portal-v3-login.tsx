"use client";
import { useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";
import { safeNextPath } from "./safe-next";
import { oauthConsentNextPath } from "./oauth-consent";
import { LoginAccess } from "./oauth-consent-panel";
import type { OAuthConsentBinding } from "./oauth-consent";
import styles from "./auth.module.css";

type Step = "phone" | "otp" | "mfa" | "verified";
export function PortalV3Login({ binding }: { binding: OAuthConsentBinding | null }) {
  const params = useSearchParams();
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<Step>("phone");
  const [factor, setFactor] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const authorizationIds = params.getAll("authorization_id");
  const consent = authorizationIds.length === 1 ? oauthConsentNextPath(authorizationIds[0]) : null;
  const next = params.getAll("next");
  const otpEnabled = process.env.NEXT_PUBLIC_TORO_V3_PHONE_OTP_ENABLED === "true";
  async function verifySession() {
    const response = await fetch("/api/auth/login", { method:"POST", cache:"no-store", credentials:"same-origin", redirect:"error", signal:AbortSignal.timeout(15000) });
    const result = await response.json();
    if (response.status === 200 && result.state === "verified") {
      if (consent) setStep("verified");
      else window.location.replace(safeNextPath(next.length === 1 ? next[0] : null, { portalOnly:true }));
      return;
    }
    if (response.status === 403 && result.state === "second_factor_required") {
      const {data,error} = await createBrowserSupabaseClient().auth.mfa.listFactors();
      const verified = data?.totp?.filter(f => f.status === "verified") ?? [];
      if (!error && verified.length === 1) { setFactor(verified[0].id); setCode(""); setStep("mfa"); return; }
      setError("Se requiere un segundo factor ya registrado. Solicita revisión de acceso."); return;
    }
    setError("No se pudo verificar el acceso TORO. No se habilitó ninguna consulta.");
  }
  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (lock.current) return;
    lock.current = true; setBusy(true); setError("");
    try {
      if (!otpEnabled) { setError("La emisión de códigos todavía no está habilitada."); return; }
      const auth = createBrowserSupabaseClient().auth;
      if (step === "phone") {
        const normalized=phone.trim();
        if (!/^\+[1-9]\d{7,14}$/.test(normalized)) {setError("Usa el teléfono registrado en formato internacional.");return;}
        const {error} = await auth.signInWithOtp({phone:normalized, options:{shouldCreateUser:false,channel:"sms"}});
        if (error) {setError("No se pudo solicitar el código.");return;}
        setPhone(normalized); setStep("otp"); setCode(""); return;
      }
      if (!/^\d{6}$/.test(code)) {setError("Ingresa el código de seis dígitos.");return;}
      if (step === "otp") {
        const {error} = await auth.verifyOtp({phone,token:code,type:"sms"});
        if(error) {setError("No se pudo verificar el código.");return;}
      } else if (step === "mfa" && factor) {
        const {error} = await auth.mfa.challengeAndVerify({factorId:factor,code});
        if(error) {setError("No se pudo verificar el segundo factor.");return;}
      } else return;
      setCode(""); await verifySession();
    } catch {setError("No se pudo verificar el acceso.");}
    finally {lock.current=false;setBusy(false);}
  }
  if (step === "verified" && consent) return <LoginAccess binding={binding} />;
  return <form className={styles.form} onSubmit={submit} aria-busy={busy}>
    {!otpEnabled && <p role="status">Acceso V3 preparado. Falta habilitar el canal verificado de códigos.</p>}
    {step === "phone" ? <label className={styles.field}>Teléfono registrado<input className={styles.input} type="tel" autoComplete="tel" value={phone} onChange={e=>setPhone(e.target.value)} required disabled={busy || !otpEnabled} /></label> :
    <label className={styles.field}>{step === "mfa" ? "Segundo factor" : "Código de acceso"}<input className={styles.input} inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e=>setCode(e.target.value)} required disabled={busy} /></label>}
    {error && <p role="alert" className={styles.error}>{error}</p>}
    <button type="submit" className={styles.primaryAction} disabled={busy || !otpEnabled}>{step==="phone"?"Solicitar código":"Verificar"}</button>
  </form>;
}
