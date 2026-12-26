// V18 candidate only. Disabled by default, never modifies /portal.
import {parsePortalAgent} from "@/features/portal/portal-navigation-state";
import {notFound} from "next/navigation";
import {isPortalDeployment} from "@/lib/server/public-demo";
import {isPortalV18ProjectsPath} from "@/features/auth/portal-paths";
import V18ProjectsPage from "@/features/portal-v18-candidate/next-integration/v18-projects-page";
export const dynamic = "force-dynamic";
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
  if(!isPortalDeployment() || !isPortalV18ProjectsPath("/portal-v18/projects")) notFound();
  const query=await searchParams;
  return <V18ProjectsPage focusCash={query.seccion==="caja"} consultation={query.seccion==="consulta"} initialAgent={parsePortalAgent(query.agente)}/>;
}
