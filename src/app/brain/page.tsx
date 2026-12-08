import { PrivateViewGuard } from "@/features/auth/private-view-guard";
import { toBrainClientView } from "@/features/brain/presentation";
import { loadBrainProjectionView, loadBrainProjectionViewForContext } from "@/lib/server/brain-projection";
import { BrainExplorer } from "./brain-explorer";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { resolveToroContext } from "@/features/context/resolver";
import { isPortalDeployment, isPublicDemo } from "@/lib/server/public-demo";
import { canonicalScopeRefForOrgId } from "@/features/brain/canonical-read";
import { hasPortalOrganizationContext } from "@/features/portal/model";
import { canReadHotelDirectory } from "@/features/tools/directory";
import { PortalHeader } from "@/features/portal/portal-header";
import Link from "next/link";
import { PortalSignOut } from "@/features/auth/portal-sign-out";
import { PortalAccessRecovery } from "@/features/auth/portal-access-recovery";
import styles from "@/features/portal/portal.module.css";

export const metadata = { title: "Cerebro" };

// Evaluate server deployment policy per request; never reuse a pre-rendered operational view.
export const dynamic = "force-dynamic";

function recoverAccess() {
  return <main id="portal-content" className={styles.page}><div className={styles.content}>
    <PortalAccessRecovery retryPath="/brain" />
  </div></main>;
}

export default async function BrainPage() {
  if (isPublicDemo()) {
    const view = await loadBrainProjectionView();
    return view.runtime.realData ? recoverAccess() : <BrainExplorer view={toBrainClientView(view)} />;
  }
  let context;
  try { context = await resolveToroContext({ mode: "organization" }); }
  catch { return recoverAccess(); }
  const portal = isPortalDeployment();
  const authorized = hasPortalOrganizationContext(context) ? context : null;
  if (portal && !authorized) {
    const access = <main id="portal-content" className={styles.page}><section className={styles.content} aria-label="Acceso al Cerebro">
      <h1 className={styles.accessHeading}>Acceso al Cerebro</h1>
      <p className={styles.contextNote}>{context ? "Elige tu contexto autorizado para continuar." : "Inicia sesión para consultar tu contexto autorizado."}</p>
      <Link href={context ? "/my-toro" : "/login?next=/brain"} prefetch={false} className={styles.personalLink}>
        {context ? "Elegir contexto" : "Iniciar sesión"}
      </Link>
      {context ? <PortalSignOut className={styles.textLink} /> : null}
    </section></main>;
    return context ? <PrivateViewGuard>{access}</PrivateViewGuard> : access;
  }
  let view;
  try {
    view = portal && authorized
      ? await loadBrainProjectionViewForContext(authorized, await createServerSupabaseClient())
      : await loadBrainProjectionView();
    if (view.runtime.realData) {
      const current = await resolveToroContext({ mode: "organization" });
      if (!authorized || !hasPortalOrganizationContext(current) || !current.orgId ||
        current.userId !== authorized.userId || current.orgId !== authorized.orgId ||
        view.projection.context.scopeRef !== canonicalScopeRefForOrgId(current.orgId)) return recoverAccess();
    }
  } catch { return recoverAccess(); }

  const content = portal && !view.runtime.realData
    ? <main id="portal-content" className={styles.page}><section className={styles.content}>
        <h1 className={styles.accessHeading}>Cerebro del Portal</h1>
        <p role="status" className={styles.contextNote}>La lectura del Cerebro no está disponible ahora. No se pudieron verificar las cifras.</p>
        <a href="/brain" className={styles.personalLink}>Volver a intentar</a>
      </section></main>
    : <BrainExplorer view={toBrainClientView(view)} />;

  return context ? <PrivateViewGuard>
    {authorized ? <PortalHeader current="brain" scopeLabel={canReadHotelDirectory(authorized) ? "Dreamcatcher" : "Organización activa"} /> : null}
    {content}
  </PrivateViewGuard> : content;
}
