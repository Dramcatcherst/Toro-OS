import Link from "next/link";
import { PortalSignOut } from "./portal-sign-out";
import type { PortalView } from "@/features/portal/portal-navigation-state";
import type { PortalContextChoicePath, PortalContextReviewPath } from "./safe-next";
import styles from "./auth.module.css";

type RecoveryPath = "/portal" | PortalContextChoicePath | PortalContextReviewPath | "/brain" | `/portal?view=${PortalView}`;

export function PortalAccessRecovery({ retryPath }: { retryPath: RecoveryPath }) {
  const next = retryPath.includes("?") ? encodeURIComponent(retryPath) : retryPath;
  return <section className={styles.recovery} aria-label="Recuperar acceso">
    <h1>No pudimos verificar tu acceso ahora.</h1>
    <p>Vuelve a intentar o entra de nuevo. Se conserva el destino permitido.</p>
    <div className={styles.recoveryActions}>
      <a href={retryPath} className={styles.primaryAction}>Volver a intentar</a>
      <Link href={`/login?next=${next}`} prefetch={false} className={styles.secondaryAction}>Ir al acceso</Link>
      <PortalSignOut className={styles.textAction} />
    </div>
  </section>;
}
