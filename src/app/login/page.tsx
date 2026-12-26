import { directAccessEnabled } from "@/features/auth/direct-access";
import { Suspense } from "react";

import { LoginAccess } from "@/features/auth/oauth-consent-panel";
import { getOAuthConsentBinding } from "@/features/auth/oauth-consent-config";
import styles from "@/features/auth/auth.module.css";
import { isPortalDeployment } from "@/lib/server/public-demo";

export const dynamic="force-dynamic";
export default function LoginPage() {
  const direct = directAccessEnabled();
  const unavailable = isPortalDeployment() && !direct &&
    (process.env.TORO_LOGIN_PROVIDER ?? "dreamteam") !== "dreamteam";
  return (
    <main className={styles.page}>
      <section className={styles.card} aria-labelledby="login-title">
        <div className={styles.brandRow}><span className={styles.wordmark}>TORO</span><span className={styles.accessLabel}>Tu espacio de trabajo</span></div>
        <h1 id="login-title">Entra a TORO</h1>
        {unavailable ? <p role="status" className={styles.lead}>El acceso de TORO no está habilitado en este entorno. Consulta a administración.</p> : <>
        <p className={styles.lead}>{direct ? "Entra con el correo de tu cuenta o tu usuario interno de TORO." : isPortalDeployment() ? "Usa tu acceso habitual de DreamTeam." : "Usa tu cuenta de trabajo."}</p>
        <Suspense fallback={<p role="status" className={styles.loading}>Cargando acceso…</p>}>
          <LoginAccess {...(direct ? {direct:true} : {})} dreamTeamAccess={isPortalDeployment()} binding={getOAuthConsentBinding()} />
        </Suspense>
        </>}
      </section>
    </main>
  );
}
