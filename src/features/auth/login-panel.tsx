import Image from "next/image";
import styles from "@/features/portal/portal.module.css";
import { LoginForm } from "./login-form";

export function LoginPanel({ dreamTeamAccess, nextPath }: { dreamTeamAccess: boolean; nextPath: string }) {
  return <main id="portal-content" className={styles.loginPage}>
    <section className={styles.loginBox}>
      <p className={styles.brand}>
        <Image src="/brand/toro/toro-logo-master-v1.jpg" width={48} height={48} alt="" unoptimized className={styles.brandMaster} />
        <span className={styles.brandName}><strong>TORO</strong><span>OPERATION SYSTEM</span></span>
      </p>
      <h1 className="mt-3 text-xl font-semibold tracking-tight">Entra a tu TORO</h1>
      <p className="mb-4 mt-1 text-sm">{dreamTeamAccess ? "Con tu acceso de DreamTeam." : "Con tu cuenta de trabajo."}</p>
      <LoginForm dreamTeamAccess={dreamTeamAccess} nextPath={nextPath} />
    </section>
  </main>;
}
