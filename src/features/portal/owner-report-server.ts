import "server-only";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { z } from "zod";
import { resolveToroContextWithSupabase } from "@/features/context/resolver";
import type { ToroResolvedContext } from "@/features/context/types";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { internalCapabilityEnabled } from "@/lib/server/public-demo";
import { canReadHotelOperations } from "./hotel-operations";
import { ownerPageId, ownerReportEnvelope, type OwnerReport } from "./owner-report";

const legacyBinding = z.object({ actorId: z.uuid(), pageId: ownerPageId }).strict();
const authBinding = z.object({ actor_id: z.uuid(), org_id: z.uuid(), page_id: ownerPageId }).strict();

function legacyPage(context: ToroResolvedContext): string | null {
  try {
    const binding = legacyBinding.parse(JSON.parse(process.env.TORO_PORTAL_OWNER_REPORT ?? "null"));
    return binding.actorId === context.userId ? binding.pageId : null;
  } catch { return null; }
}

function founderPage(user: User, context: ToroResolvedContext): string | null {
  const binding = authBinding.safeParse(user.app_metadata?.toro_owner_report);
  return binding.success && binding.data.actor_id === user.id && binding.data.org_id === context.orgId
    ? binding.data.page_id : null;
}
function ownerScope(context: ToroResolvedContext | null) {
  return canReadHotelOperations(context) && context?.membership?.roles.includes("ADMIN");
}
async function verifiedFounder(client: SupabaseClient, context: ToroResolvedContext) {
  const { data, error } = await client.auth.getUser();
  return !error && data.user?.id === context.userId && data.user.app_metadata?.toro_role === "FOUNDER" ? data.user : null;
}
const pageHref = (page: string) => `https://chatgpt.com/space/${page}`;

/** Original server-only link for deployments awaiting a verified Auth binding. */
export async function readOwnerReportHref(context: ToroResolvedContext): Promise<string | null> {
  if (!ownerScope(context)) return null;
  const page = legacyPage(context);
  if (!page) return null;
  try {
    const founder = await verifiedFounder(await createServerSupabaseClient(), context);
    return founder && (founder.app_metadata?.toro_owner_report === undefined || founderPage(founder, context) === page)
      ? pageHref(page) : null;
  } catch { return null; }
}

/** One authenticated read for the Reports panel and the pre-existing navigation link. */
export async function readOwnerReport(context: ToroResolvedContext): Promise<OwnerReport | null> {
  if (!ownerScope(context) || !internalCapabilityEnabled("TORO_BRAIN_CANONICAL_READ_ENABLED")) return null;
  try {
    const client = await createServerSupabaseClient();
    const founder = await verifiedFounder(client, context);
    if (!founder) return null;
    const legacy = legacyPage(context);
    const page = founderPage(founder, context);
    if (founder.app_metadata?.toro_owner_report === undefined) {
      return legacy ? { reportHref: pageHref(legacy), receipt: null } : null;
    }
    if (!page || (legacy && legacy !== page)) return null;
    const linkOnly = { reportHref: pageHref(page), receipt: null };
    const read = await client.rpc("toro_portal_owner_report_read_v1", { p_org_id: context.orgId }).then(
      value => value, () => null,
    );
    const current = await resolveToroContextWithSupabase(client, { mode: "organization", orgId: context.orgId });
    if (!ownerScope(current) || !current || current.userId !== context.userId || current.orgId !== context.orgId) return null;
    const refreshed = await verifiedFounder(client, current);
    if (!refreshed || founderPage(refreshed, current) !== page) return null;
    if (!read || read.error || read.data === null) return linkOnly;
    const parsed = ownerReportEnvelope.safeParse(read.data);
    if (!parsed.success) return linkOnly;
    const result = parsed.data;
    if (result.orgId !== current.orgId || result.actorId !== current.userId || result.pageId !== page) return null;
    const receipt = result.receipt;
    if (!receipt || Date.parse(receipt.recordedAt) > Date.parse(result.generatedAt)
        || Date.parse(receipt.scheduledFor) > Date.parse(receipt.recordedAt)) return linkOnly;
    return { ...linkOnly, receipt };
  } catch { return null; }
}
