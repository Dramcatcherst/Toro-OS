import "server-only";
import type {ToroResolvedContext} from "@/features/context/types";
import {createServerSupabaseClient} from "@/lib/supabase/server";
import {resolveToroContext} from "@/features/context/resolver";
import {ownScheduleScope, type OwnScheduleView} from "@/features/people/own-schedule";
import {loadOwnScheduleForDates,scheduleDates} from "@/features/people/own-schedule-period-server";

/** Private server renderer. No user-supplied employee, organization or identity. */
export function ownScheduleQueryDates(query:Record<string,string|string[]|undefined>){
  const params=new URLSearchParams();
  for(const [key,value] of Object.entries(query)){
    if(Array.isArray(value))for(const item of value)params.append(key,item);
    else if(value!==undefined)params.append(key,value);
  }
  return scheduleDates(params,true);
}

export async function ownSchedule(query:Record<string,string|string[]|undefined>,onContext?:(context:ToroResolvedContext|null)=>void):Promise<OwnScheduleView>{
  const dates=ownScheduleQueryDates(query);
  if(dates===null)return {state:"invalid_period"};
  try{
    const client=await createServerSupabaseClient();
    const context=await resolveToroContext({mode:"organization"},client);
    onContext?.(context);
    if(!context||!ownScheduleScope(context))return {state:"denied"};
    return await loadOwnScheduleForDates(context,client,dates);
  }catch{return {state:"unavailable"};}
}
