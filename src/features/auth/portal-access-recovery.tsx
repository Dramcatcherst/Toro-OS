import Link from "next/link";
import { PortalSignOut } from "./portal-sign-out";
import type { PortalView } from "@/features/portal/portal-navigation-state";
import styles from "@/features/portal/portal.module.css";

type RecoveryPath = "/portal" | "/my-toro" | "/brain" | `/portal?view=${PortalView}`;

export function PortalAccessRecovery({ retryPath }: { retryPath: RecoveryPath }) {
  const next = retryPath.includes("?") ? encodeURIComponent(retryPath) : retryPath;
  return <section className={styles.panel} aria-label="Recuperar acceso">
    <h1 className={styles.accessHeading}>No pudimos verificar tu acceso ahora.</h1>
    <p className={styles.contextNote}>Vuelve a intentar o cierra esta sesión para entrar de nuevo.</p>
    <a href={retryPath} className={styles.personalLink}>Volver a intentar</a>
    <Link href={`/login?next=${next}`} prefetch={false} className={styles.personalLink}>Ir al acceso</Link>
    <PortalSignOut className={styles.textLink} />
  </section>;
}
