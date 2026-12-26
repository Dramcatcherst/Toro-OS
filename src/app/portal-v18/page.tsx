import {notFound} from 'next/navigation';
import {isPortalDeployment} from '@/lib/server/public-demo';
import {isPortalV18Path,V18_ROUTES} from '@/features/auth/portal-paths';
import {V18Home} from '@/features/portal-v18-candidate/next-integration/v18-home';

export const dynamic='force-dynamic';
export default function Page(){
  if(!isPortalDeployment()||!isPortalV18Path(V18_ROUTES.home))notFound();
  return <V18Home/>;
}
