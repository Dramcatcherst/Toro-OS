// New V18 candidate only. Same existing authenticated perimeter; no new API.
import {notFound} from "next/navigation";
import {isPortalDeployment} from "@/lib/server/public-demo";
import {isPortalV18SchedulePath} from "@/features/auth/portal-paths";
import V18SchedulePage from "@/features/portal-v18-candidate/next-integration/v18-schedule-page";
export const dynamic="force-dynamic";
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
  if(!isPortalDeployment()||!isPortalV18SchedulePath("/portal-v18/mi-horario"))notFound();
  return <V18SchedulePage query={await searchParams}/>;
}
