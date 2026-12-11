import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ToroResolvedContext } from "@/features/context/types";
import { resolveToroContextWithSupabase } from "@/features/context/resolver";
import { portalSessionAllowed } from "@/features/auth/portal-session";
import { withAuthBudget } from "@/features/auth/request-budget";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { SUPABASE_READ_TIMEOUT_MS } from "@/lib/supabase/read-fetch";
import { isPortalDeployment, isPublicDemo } from "@/lib/server/public-demo";
import {
  dateInScheduleZone, eligibleOwnScheduleEmployee, ownScheduleScope, OWN_SCHEDULE_ROW_LIMIT,
  projectOwnSchedule, sameOwnScheduleScope, validOwnSchedulePeriod,
  type OwnSchedulePeriod, type OwnScheduleView,
} from "./own-schedule";

const employeeFields = "id,org_id,user_id,status,employment_status,hire_date,termination_date,deleted_at";
const shiftFields = "id,org_id,employee_id,status,shift_date,starts_at,ends_at,break_minutes,assignment_status,published_at,confirmed_at,updated_at,deleted_at";

/** Prepared adapter only: no route, menu, capability or production flag calls this reader yet. */
export async function loadOwnScheduleWithClient(
  context: ToroResolvedContext, client: SupabaseClient, requestedPeriod: OwnSchedulePeriod,
): Promise<OwnScheduleView> {
  if (isPublicDemo()) return { state: "disabled" };
  const scope = ownScheduleScope(context);
  if (!scope) return { state: "denied" };
  const period = { ...requestedPeriod };
  if (!validOwnSchedulePeriod(period)) return { state: "invalid_period" };
  try {
    return await withAuthBudget(SUPABASE_READ_TIMEOUT_MS, async signal => {
      const checkContext = async () => {
        // The Portal resolver enforces this already. Internal QA must preserve
        // the same revocation policy rather than bypass it through deployment mode.
        if (!isPortalDeployment() && !await portalSessionAllowed(client)) return false;
        signal.throwIfAborted();
        const current = await resolveToroContextWithSupabase(client, { mode: "organization", orgId: scope.orgId });
        signal.throwIfAborted();
        return sameOwnScheduleScope(current, scope) && sameOwnScheduleScope(context, scope);
      };
      const checkEmployee = async () => {
        signal.throwIfAborted();
        const result = await client.from("employees").select(employeeFields)
          .eq("org_id", scope.orgId).eq("user_id", scope.userId).is("deleted_at", null)
          .limit(2).abortSignal(signal);
        signal.throwIfAborted();
        return !result.error && eligibleOwnScheduleEmployee(result.data, scope, dateInScheduleZone(new Date(), period.timeZone));
      };
      if (!await checkContext() || !await checkEmployee()) return { state: "denied" };
      const result = await client.from("shift_assignments").select(shiftFields)
        .eq("org_id", scope.orgId).eq("employee_id", scope.employeeId).eq("status", "active")
        .is("deleted_at", null).in("assignment_status", ["published", "confirmed"]).not("published_at", "is", null)
        .gte("shift_date", period.from).lte("shift_date", period.to)
        .order("shift_date", { ascending: true }).order("starts_at", { ascending: true }).order("id", { ascending: true })
        .limit(OWN_SCHEDULE_ROW_LIMIT + 1).abortSignal(signal);
      signal.throwIfAborted();
      // Revalidate both actor/scope and unique eligible employment after the awaited source.
      if (!await checkContext() || !await checkEmployee() || !sameOwnScheduleScope(context, scope)) return { state: "denied" };
      if (result.error) return { state: "unavailable" };
      return projectOwnSchedule(result.data, scope, period, new Date().toISOString());
    });
  } catch {
    // Transport/auth errors and deadlines never expose provider details or partial rows.
    return { state: "unavailable" };
  }
}

export async function loadOwnSchedule(context: ToroResolvedContext, period: OwnSchedulePeriod): Promise<OwnScheduleView> {
  if (isPublicDemo()) return { state: "disabled" };
  if (!ownScheduleScope(context)) return { state: "denied" };
  if (!validOwnSchedulePeriod(period)) return { state: "invalid_period" };
  try { return await loadOwnScheduleWithClient(context, await createServerSupabaseClient(), period); }
  catch { return { state: "unavailable" }; }
}
