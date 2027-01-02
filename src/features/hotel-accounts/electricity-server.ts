import "server-only";
import { z } from "zod";
import type { ToroResolvedContext } from "@/features/context/types";
import { resolveToroContextWithSupabase } from "@/features/context/resolver";
import { DIRECTORY_SCOPE } from "@/features/tools/directory";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { accountsEntry } from "./server";

const month = z.string().regex(/^202[1-6]-(0[1-9]|1[012])$/);
const number = z.number().finite().min(0).max(100000000);
const id = z.string().regex(/^\d{5,10}$/);
const service = z
  .object({
    n: id,
    meter: id,
    area: z.string().min(1).max(70),
    rate: z.string().max(80),
    usage: z.string().max(70),
    bill: z.string().regex(/^506\d{47}$/),
    base: number,
    demand: number.nullable(),
    rows: z
      .array(z.tuple([month, number, number, number.nullable()]))
      .min(1)
      .max(72),
  })
  .strict();
export const electricitySchema = z
  .object({
    edition: z.literal("2026-12-31"),
    property: z.literal(DIRECTORY_SCOPE.propertyId),
    services: z.array(service).length(6),
    occupancy: z
      .array(
        z
          .object({
            d: month,
            days: number.int().min(1).max(31),
            rooms: number.int(),
            pct: number.max(100),
            guests: number.int(),
          })
          .strict(),
      )
      .length(29),
    secondary: z
      .array(z.tuple([id, month, number, number.nullable()]))
      .length(30),
    expenses: z
      .array(z.tuple([z.string().regex(/^CE-\d+$/), z.string().date(), number]))
      .length(4),
  })
  .strict()
  .refine((data) => {
    const keys = new Set(data.services.map((s) => s.n));
    const seen = new Set(
      data.services.flatMap((s) => s.rows.map((r) => s.n + ":" + r[0])),
    );
    const rows = data.services.flatMap((s) => s.rows);
    return (
      keys.size === 6 &&
      new Set(data.services.map((s) => s.meter)).size === 6 &&
      data.services.every((s) => s.rows.some((row) => row[0] === "2026-12")) &&
      rows.length === 201 &&
      seen.size === 201 &&
      new Set(data.occupancy.map((o) => o.d)).size === 29 &&
      new Set(data.expenses.map((e) => e[0])).size === 4 &&
      new Set(data.secondary.map(([n, d]) => n + ":" + d)).size === 30 &&
      data.secondary.every(([n, d]) => keys.has(n) && !seen.has(n + ":" + d))
    );
  });
const envelope = z
  .object({
    orgId: z.literal(DIRECTORY_SCOPE.orgId),
    actorId: z.string().uuid(),
    electricity: electricitySchema,
  })
  .strict();
export type Electricity = z.infer<typeof electricitySchema>;
export type EnergyView =
  { state: "ready"; data: Electricity } | { state: "denied" | "unavailable" };

export async function loadElectricity(
  context: ToroResolvedContext,
): Promise<EnergyView> {
  if (!accountsEntry(context)) return { state: "denied" };
  const actor = context.userId,
    org = DIRECTORY_SCOPE.orgId;
  try {
    const client = await createServerSupabaseClient();
    const { data, error } = await client
      .rpc("toro_portal_hotel_accounts_v1", {
        p_org_id: org,
        p_actor_id: actor,
      })
      .setHeader("x-toro-report", "hotel-electricity-v1");
    if (error)
      return { state: error.code === "42501" ? "denied" : "unavailable" };
    const checked = envelope.safeParse(data);
    if (!checked.success) return { state: "unavailable" };
    const current = await resolveToroContextWithSupabase(client, {
      mode: "organization",
      orgId: org,
    });
    if (
      !accountsEntry(current) ||
      !accountsEntry(context) ||
      current?.userId !== actor ||
      context.userId !== actor ||
      checked.data.actorId !== actor
    )
      return { state: "denied" };
    return { state: "ready", data: checked.data.electricity };
  } catch {
    return { state: "unavailable" };
  }
}
