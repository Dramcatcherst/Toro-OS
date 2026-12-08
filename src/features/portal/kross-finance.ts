import { z } from "zod";
import type { ToroResolvedContext } from "@/features/context/types";
import { HOTEL_OPERATIONS_SCOPE } from "./hotel-operations";

/** Qualifies the current work account to request the aggregate. SQL verifies the hotel assignment. */
export function canRequestHotelKrossFinance(context: ToroResolvedContext | null): context is ToroResolvedContext {
  return Boolean(context?.userId.trim() && context.mode === "organization" && !context.requiresContextChoice &&
    context.canUseOrganizationData && context.allowedDataScopes.includes("work_org") &&
    context.orgId === HOTEL_OPERATIONS_SCOPE.orgId && context.membership?.orgId === context.orgId &&
    context.membership.status === "active" && context.membership.roles.length > 0);
}

const day = z.iso.date();
const instant = z.iso.datetime({ offset: true });
const amount = z.number().finite().min(-Number.MAX_SAFE_INTEGER / 100).max(Number.MAX_SAFE_INTEGER / 100).nullable();
const month = z.object({
  source: z.enum(["production", "payments"]), month: day, records: z.number().int().positive(),
  importedAt: instant.nullable(), firstDate: day.nullable(), lastDate: day.nullable(),
  lodgingUsd: amount, reservationUsd: amount, paymentsUsd: amount, uncertain: z.number().int().nonnegative(),
}).strict().superRefine((row, ctx) => {
  const invalid = !row.month.endsWith("-01") || row.uncertain > row.records ||
    (row.source === "production"
      ? row.firstDate !== null || row.lastDate !== null || row.uncertain !== 0 || row.paymentsUsd !== null
      : !row.firstDate || !row.lastDate || row.firstDate > row.lastDate ||
        row.firstDate.slice(0, 7) !== row.month.slice(0, 7) || row.lastDate.slice(0, 7) !== row.month.slice(0, 7) ||
        row.lodgingUsd !== null || row.reservationUsd !== null || (row.uncertain > 0 && row.paymentsUsd !== null));
  if (invalid) ctx.addIssue({ code: "custom", message: "Corte de Kross inconsistente" });
});
const envelope = z.object({
  contract: z.literal("kross-finance-months-v1"), orgId: z.literal(HOTEL_OPERATIONS_SCOPE.orgId),
  actorId: z.uuid(), propertyId: z.literal(HOTEL_OPERATIONS_SCOPE.propertyId),
  readAt: instant, months: z.array(month).max(48),
}).strict();
export type KrossFinanceMonth = z.infer<typeof month>;
export type KrossFinanceView = { state: "ready"; months: KrossFinanceMonth[] } | { state: "unavailable" };

export function projectKrossFinance(raw: unknown, userId: string): KrossFinanceView {
  const parsed = envelope.safeParse(raw);
  if (!parsed.success || parsed.data.actorId !== userId) return { state: "unavailable" };
  const { months, readAt } = parsed.data;
  if (new Set(months.map(row => row.source + row.month)).size !== months.length ||
      ["production","payments"].some(source => months.filter(row => row.source === source).length > 24) ||
      months.some(row => row.importedAt && Date.parse(row.importedAt) > Date.parse(readAt))) return { state: "unavailable" };
  return { state: "ready", months: months.sort((a,b) => b.month.localeCompare(a.month)) };
}
