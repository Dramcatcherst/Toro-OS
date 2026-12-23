import {ownPlanner,Shift} from './people';
import {activeAttendanceBlockRecords,attendanceBreakSummary} from './attendance-blocks';
export type Context={mode:string;orgId:string;employeeId:string;membershipActive:boolean;employmentActive:boolean;sessionActive:boolean;capabilities:readonly string[];timezone:string};
export type ScopedShift=Shift & {orgId:string};
export function readPeopleProjection(ctx:Context,rows:ScopedShift[],from:string,to:string){
 if(ctx.mode!=='CANONICAL_READ'||!ctx.orgId||!ctx.employeeId||!ctx.membershipActive||!ctx.employmentActive||!ctx.sessionActive||!ctx.capabilities.includes('people.my_schedule')||ctx.timezone!=='America/Costa_Rica')throw Error('unauthorized');
 if(rows.some(r=>r.orgId!==ctx.orgId||r.employeeId!==ctx.employeeId))throw Error('scope mismatch');
 for(const d of [from,to]){if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Number.isFinite(Date.parse(d))||new Date(d).toISOString().slice(0,10)!==d)throw Error('invalid date');}
 if(from>to)throw Error('invalid date range');
 return ownPlanner(rows,ctx.employeeId,from,to);
}
export function attendanceProjection(rows:unknown){const active=activeAttendanceBlockRecords(rows);return {blocks:active,breaks:attendanceBreakSummary(active),payableMinutes:null};}
export type ScopedAttendanceDay={id:string;orgId:string;employeeId:string;date:string};
export type ScopedAttendanceBlock=Record<string,unknown>&{org_id:string;attendance_day_id:string};
/** Server-side projection only; the host must supply authenticated context and scoped rows. */
export function readOwnAttendance(ctx:Context,day:ScopedAttendanceDay,rows:ScopedAttendanceBlock[]){
 if(ctx.mode!=='CANONICAL_READ'||!ctx.orgId||!ctx.employeeId||!ctx.membershipActive||!ctx.employmentActive||!ctx.sessionActive||!ctx.capabilities.includes('people.my_attendance')||ctx.timezone!=='America/Costa_Rica')throw Error('unauthorized');
 if(!day.id||day.orgId!==ctx.orgId||day.employeeId!==ctx.employeeId||!/^\d{4}-\d{2}-\d{2}$/.test(day.date)||!Number.isFinite(Date.parse(day.date))||new Date(day.date).toISOString().slice(0,10)!==day.date)throw Error('scope mismatch');
 if(rows.some(r=>r.org_id!==ctx.orgId||r.attendance_day_id!==day.id))throw Error('scope mismatch');
 const projection=attendanceProjection(rows);
 return {date:day.date,blocks:projection.blocks.map(b=>({entry_at:b.entry_at,exit_at:b.exit_at??null})),breaks:projection.breaks,payableMinutes:null,freshness:'unverified'};
}
