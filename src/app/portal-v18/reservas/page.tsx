import {notFound} from 'next/navigation';
import {isPortalDeployment} from '@/lib/server/public-demo';
import {isPortalV18Path,V18_ROUTES} from '@/features/auth/portal-paths';
import {KrossBookingAssist} from '@/features/kross/booking-assist';
import {parseBookingAssistPrefill} from '@/features/kross/booking-assist-prefill';
import {V18Shell} from '@/features/portal-v18-candidate/next-integration/v18-shell';

export const dynamic='force-dynamic';
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
  if(!isPortalDeployment()||!isPortalV18Path(V18_ROUTES.booking))notFound();
  const raw=await searchParams;
  const params=new URLSearchParams();
  for(const [key,value] of Object.entries(raw)) {
    // Repeated/ambiguous fields never gain authority.
    if(typeof value==='string')params.set(key,value);
  }
  return <V18Shell current="booking" title="Reservas y cotizaciones">
    <KrossBookingAssist initial={parseBookingAssistPrefill(params)} embedded/>
  </V18Shell>;
}
