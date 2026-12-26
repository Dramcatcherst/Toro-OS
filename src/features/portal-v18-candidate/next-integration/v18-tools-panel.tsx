import {Capabilities} from "./capabilities";
import catalog from "../../../../data/toro_capability_catalog_seed.json";
import React,{type ReactNode} from 'react';
import {V18ContextAccess} from '@/features/auth/v18-context-access';
import {loadHotelDirectory,type DirectoryView} from '@/features/tools/server';
import {PortalToolCatalogue} from '@/features/tools/portal-tool-catalogue';
import {V18_ROUTES} from '@/features/auth/portal-paths';

export function V18ToolsView({view,access}:{view:DirectoryView;access?:ReactNode}){
  const authorized=view.state==='ready'||(view.state==='unavailable'&&view.navigationAuthorized===true);
  return <section className="work-section" aria-label="Herramientas autorizadas">
    <div className="heading"><h2>Herramientas para tu trabajo</h2><span className="pill">Según tus permisos</span></div>
    {authorized ? <>
      {view.state==='unavailable'&&<p role="status">El directorio completo no está disponible. Aquí sólo aparecen accesos verificados.</p>}
      <Capabilities items={catalog.capabilities.map(({key,name,status})=>({key,name,status}))}/><div id="directorio"/><PortalToolCatalogue items={view.catalogueItems} idPrefix="v18-tools" mode={view.catalogueMode}/>
    </> : <>
      <p role="status">{view.state==='denied'?'Entra con tu cuenta de trabajo para consultar las herramientas permitidas.':'No pudimos verificar tu acceso a las herramientas. Vuelve a intentarlo o comprueba tu sesión.'}</p>
      {access===undefined?<a className="v18-action" href={'/login?next='+encodeURIComponent(V18_ROUTES.tools)}>Entrar a TORO</a>:access??<a className="v18-action" href={V18_ROUTES.tools}>Volver a consultar</a>}
      <a className="v18-action" href={V18_ROUTES.home}>Volver a Inicio</a>
    </>}
  </section>;
}
export async function V18ToolsPanel(){
  // No old-Portal navigation catalogue; just the previously authorized canonical reader.
  const view=await loadHotelDirectory({includeCompleteCatalogue:true});
  const authorized=view.state==="ready"||(view.state==="unavailable"&&view.navigationAuthorized===true);
  return <V18ToolsView view={view} access={authorized?undefined:await V18ContextAccess({returnPath:V18_ROUTES.tools})}/>;
}
