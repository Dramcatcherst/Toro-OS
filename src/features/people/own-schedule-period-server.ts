import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ToroResolvedContext } from "@/features/context/types";
import { ownScheduleScope, dateInScheduleZone, validOwnSchedulePeriod, type OwnScheduleView } from "./own-schedule";
import { loadOwnScheduleWithClient } from "./own-schedule-server";

export type ScheduleDates = {from:string;to:string};
/** Shared strict input parser. Only the private page permits an empty initial query. */
export function scheduleDates(params:URLSearchParams, defaultWeek=false):ScheduleDates|null|undefined {
  if(defaultWeek && [...params.keys()].length===0) return undefined;
  if([...params.keys()].some(key=>key!=="from"&&key!=="to") ||
    params.getAll("from").length!==1 || params.getAll("to").length!==1) return null;
  const dates={from:params.get("from")!,to:params.get("to")!};
  return validOwnSchedulePeriod({...dates,timeZone:"UTC"}) ? dates:null;
}
/** Reuse caller's RLS client, organization timezone and established self-only reader.
 * No employee IDs accepted from a caller. The existing reader performs pre/post checks. */
export async function loadOwnScheduleForDates(context:ToroResolvedContext,client:SupabaseClient,dates:ScheduleDates|undefined,now=new Date()):Promise<OwnScheduleView>{
  const scope=ownScheduleScope(context);
  if(!scope) return {state:"denied"};
  if(dates && !validOwnSchedulePeriod({...dates,timeZone:"UTC"})) return {state:"invalid_period"};
  try {
    const {data,error}=await client.from("properties").select("timezone").eq("org_id",scope.orgId).limit(2);
    if(error||!Array.isArray(data)||data.length!==1||typeof data[0]?.timezone!=="string")return {state:"unavailable"};
    const timeZone=data[0].timezone;
    if(!dates){
      const from=dateInScheduleZone(now,timeZone);
      const to=new Date(Date.parse(from+"T00:00:00Z")+6*86400000).toISOString().slice(0,10);
      dates={from,to};
    }
    const period={...dates,timeZone};
    if(!validOwnSchedulePeriod(period))return {state:"unavailable"};
    return await loadOwnScheduleWithClient(context,client,period);
  } catch { return {state:"unavailable"}; }
}
