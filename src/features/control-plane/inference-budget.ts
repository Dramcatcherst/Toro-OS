import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { internalCapabilityEnabled } from "@/lib/server/public-demo";
import type { ToroInferencePlan } from "./inference-routing";

type Candidate = Extract<ToroInferencePlan, {state:"candidate"}>;

export type ToroInferenceReservation = {
  state: "reserved";
  orgId: string;
  taskId: string;
  parentRunId: string;
  runId: string;
  receiptId: string;
  fencingToken: number;
  parentFence: number;
  requestDigest: string;
  policyRevision: string;
  provider: string;
  model: string;
  modelRevision: string;
  reservedUsdMicros: number;
  remainingUsdMicros: number;
  reservationsUsed?: number;
  maxReservations?: number;
  canDispatch: false;
  providerCallOccurred: false;
};

type ReservationInput = {
  orgId: string;
  taskId: string;
  parentRunId: string;
  runId: string;
  parentFence: number;
  workerId: string;
  fencingToken: number;
  requestDigest: string;
  // Bound from trusted admission metadata, never from the user or model.
  expectedMaxReservations?: number;
  plan: Candidate;
};

const positive=(value:unknown):value is number=>typeof value==="number"&&Number.isSafeInteger(value)&&value>0;
const nonnegative=(value:unknown):value is number=>typeof value==="number"&&Number.isSafeInteger(value)&&value>=0;
const uuid=(v:unknown):v is string=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(v);
const bounded=(v:unknown):v is string=>typeof v==="string"&&v.trim().length>0&&v.length<=256;

// The caller is the trusted existing worker, not a model or browser request.
// This performs only the reservation; it never calls a provider or approves
// provider dispatch. A lost/ambiguous response is not a retry signal.
export async function reserveToroInferenceBudget(
  supabase: Pick<SupabaseClient,"rpc">,
  input: ReservationInput,
): Promise<ToroInferenceReservation|null> {
  if (!internalCapabilityEnabled("TORO_INFERENCE_RESERVATION_ENABLED")) return null;
  if (!input || !input.plan || input.plan.state!=="candidate" || input.plan.canDispatch!==false ||
      ![input.orgId,input.taskId,input.parentRunId,input.runId].every(uuid) ||
      input.parentRunId===input.runId || !positive(input.parentFence) || !positive(input.fencingToken) ||
      (input.expectedMaxReservations !== undefined && (!positive(input.expectedMaxReservations) || input.expectedMaxReservations>128)) ||
      !bounded(input.workerId) || !/^[0-9a-f]{64}$/.test(input.requestDigest) ||
      !positive(input.plan.upperBoundUsdMicros) || !positive(input.plan.timeoutMs) ||
      !positive(input.plan.maxOutputTokens) ||
      ![input.plan.provider,input.plan.model,input.plan.revision,input.plan.policyRevision].every(bounded))
    return null;
  const {data,error}=await supabase.rpc("toro_reserve_inference_budget_v1",{
    p_org_id:input.orgId,p_task_id:input.taskId,p_parent_run_id:input.parentRunId,p_run_id:input.runId,
    p_parent_fence:input.parentFence,p_worker_id:input.workerId,p_fencing_token:input.fencingToken,
    p_request_digest:input.requestDigest,p_policy_revision:input.plan.policyRevision,
    p_provider:input.plan.provider,p_model:input.plan.model,p_model_revision:input.plan.revision,
    p_expected_quote_usd_micros:input.plan.upperBoundUsdMicros,
  });
  if(error) throw new Error("TORO inference reservation outcome is unknown; reconcile before retry.");
  if(data===null) return null;
  if(!data || typeof data!=="object" || Array.isArray(data)) throw new Error("Invalid TORO inference reservation receipt.");
  const receipt=data as Record<string,unknown>;
  if(receipt.state!=="reserved" || receipt.orgId!==input.orgId || receipt.taskId!==input.taskId ||
      receipt.parentRunId!==input.parentRunId || receipt.runId!==input.runId ||
      receipt.fencingToken!==input.fencingToken || receipt.parentFence!==input.parentFence ||
      receipt.requestDigest!==input.requestDigest || receipt.policyRevision!==input.plan.policyRevision ||
      receipt.provider!==input.plan.provider || receipt.model!==input.plan.model || receipt.modelRevision!==input.plan.revision ||
      receipt.reservedUsdMicros!==input.plan.upperBoundUsdMicros || !positive(receipt.reservedUsdMicros) ||
      !nonnegative(receipt.remainingUsdMicros) || !uuid(receipt.receiptId) ||
      receipt.canDispatch!==false || receipt.providerCallOccurred!==false)
    throw new Error("Invalid TORO inference reservation receipt.");
  const hasCount = Object.prototype.hasOwnProperty.call(receipt,"reservationsUsed");
  const hasCap = Object.prototype.hasOwnProperty.call(receipt,"maxReservations");
  if (hasCount !== hasCap ||
      (hasCap && (!positive(receipt.maxReservations) || receipt.maxReservations>128 ||
        !positive(receipt.reservationsUsed) || receipt.reservationsUsed>receipt.maxReservations)) ||
      (input.expectedMaxReservations !== undefined && (!hasCap || receipt.maxReservations!==input.expectedMaxReservations))) {
    // A receipt may have committed: stop and reconcile, never retry blindly.
    throw new Error("Invalid TORO inference reservation receipt; reconcile before retry.");
  }
  return receipt as ToroInferenceReservation;
}
