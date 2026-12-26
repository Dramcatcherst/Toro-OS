import "server-only";
import React from "react";
import { ContextSelectionForm } from "./context-selection-form";
import { isPortalV18NavigationPath, isPortalPagePath } from "./portal-paths";
import { loadToroOrganizationChoices } from "@/features/context/organization-selection";
import { resolveToroContext } from "@/features/context/resolver";
import type { ToroResolvedContext } from "@/features/context/types";

/** Reuse existing verified identity and preference cookie. Navigation is not authorization. */
export async function V18ContextAccess({returnPath, context}:{
  returnPath:string; context?:ToroResolvedContext|null;
}){
  if (!isPortalV18NavigationPath(returnPath) || !isPortalPagePath(returnPath)) return null;
  let resolved = context;
  try { if (resolved === undefined) resolved=await resolveToroContext({mode:"organization"}); }
  catch { resolved=null; }
  if (!resolved) return <section aria-label="Acceso TORO" className="work-section">
    <h2>Accede a tu cuenta TORO</h2>
    <p>No se ha podido verificar tu sesión de trabajo. El acceso a la vista previa no inicia sesión en TORO.</p>
    <a href={`/login?next=${encodeURIComponent(returnPath)}`}>Entrar a TORO</a>
  </section>;
  if(resolved.requiresContextChoice){
    const result=await loadToroOrganizationChoices(resolved);
    return <section aria-label="Elegir organización" className="work-section">
      <h2>¿En qué empresa vas a trabajar?</h2>
      {result.state==="ready" ? <ContextSelectionForm intent="select" returnV18={returnPath}>
        {result.choices.map(choice=><button key={choice.id} type="submit" name="organizationId" value={choice.id}>{choice.name}</button>)}
      </ContextSelectionForm>:<p role="status">No pudimos verificar tus empresas disponibles. Intenta nuevamente o solicita ayuda al administrador.</p>}
    </section>;
  }
  if(resolved.mode!=="organization" || !resolved.orgId || !resolved.canUseOrganizationData ||
      resolved.membership?.status!=="active" || resolved.membership.orgId!==resolved.orgId ||
      !resolved.allowedDataScopes.includes("work_org")){
    return <section aria-label="Acceso TORO" className="work-section"><p role="status">No se ha confirmado acceso a una empresa para esta consulta. Solicita ayuda al administrador.</p></section>;
  }
  // Authenticated users only. Missing runtime flags do not permit a silent fallback
  // to direct reads, nor do they imply disabled scheduling or external tools.
  if ((returnPath==="/portal-v18/projects" || returnPath==="/portal-v18") &&
      (process.env.TORO_BRAIN_CANONICAL_READ_ENABLED!=="true" || process.env.TORO_PORTAL_READ_TRANSPORT!=="rpc_v1")) {
    return <section aria-label="Estado de datos" className="work-section"><p role="status">Tu acceso está verificado. En esta versión todavía no están habilitados los datos de gestión. No significa que no haya tareas ni proyectos.</p></section>;
  }
  return null;
}
