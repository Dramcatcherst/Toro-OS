import {notFound} from 'next/navigation';
import {isPortalDeployment} from '@/lib/server/public-demo';
import {isPortalV18Path,V18_ROUTES} from '@/features/auth/portal-paths';
import {V18Shell} from '@/features/portal-v18-candidate/next-integration/v18-shell';
import {V18ToolsPanel} from '@/features/portal-v18-candidate/next-integration/v18-tools-panel';

export const dynamic='force-dynamic';
export default function Page(){
  if(!isPortalDeployment()||!isPortalV18Path(V18_ROUTES.tools))notFound();
  return <V18Shell current="tools" title="Herramientas"><V18ToolsPanel/></V18Shell>;
}
