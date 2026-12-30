import { Suspense } from "react";

import { PortalV3Login } from "@/features/auth/portal-v3-login";
import { LoginAccess } from "@/features/auth/oauth-consent-panel";
import { getOAuthConsentBinding } from "@/features/auth/oauth-consent-config";
import styles from "@/features/auth/auth.module.css";
import { isPortalDeployment } from "@/lib/server/public-demo";

export default function LoginPage() {
  return (
    <main className={styles.page}>
      <section className={styles.card} aria-labelledby="login-title">
        <div className={styles.brandRow}><span className={styles.wordmark}>TORO</span><span className={styles.accessLabel}>Tu espacio de trabajo</span></div>
        <h1 id="login-title">Entra a TORO</h1>
        <p className={styles.lead}>{isPortalDeployment() ? "Usa tu teléfono individual verificado." : "Usa tu cuenta de trabajo."}</p>
        <Suspense fallback={<p role="status" className={styles.loading}>Cargando acceso…</p>}>
          {isPortalDeployment() ? <PortalV3Login binding={getOAuthConsentBinding()} /> : <LoginAccess binding={getOAuthConsentBinding()} />}
        </Suspense>
      </section>
    </main>
  );
}
