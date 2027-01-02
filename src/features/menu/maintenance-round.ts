import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { ToroCapabilityFocus } from "./server";

const limit = 200;
const roundSchema = z.object({
  round_key: z.string().startsWith("MNT-DAILY-P0-P1-"),
  property_id: z.string().uuid(),
  created_at: z.string().datetime({ offset: true }),
});
const checkSchema = z.object({
  check_id: z.string().uuid(),
  check_text: z.string().trim().min(1),
  area_label: z.string().nullable(),
  result_status: z.string().nullable(),
  requires_supervisor_review: z.boolean().nullable(),
  closure_ready: z.boolean().nullable(),
});
const labels = new Map([
  ["pending", "Pendiente"], ["fail", "Falló"], ["not_reviewed", "Sin revisar"], ["pass", "Prueba superada"],
]);

/** Called only after the existing organization menu admitted this read. */
export async function readMaintenanceRound(
  client: SupabaseClient, orgId: string, label: string,
): Promise<ToroCapabilityFocus | null> {
  const rounds = await client.schema("facilities").from("inspection_rounds")
    .select("round_key, property_id, created_at")
    .eq("org_id", orgId).like("round_key", "MNT-DAILY-P0-P1-%")
    .order("created_at", { ascending: false }).order("round_key").limit(1);
  const round = roundSchema.safeParse(rounds.data?.[0]);
  if (rounds.error || !round.success) return null;

  const { data, error, count } = await client.schema("facilities").from("inspection_field_capture_v")
    .select("check_id, check_order, area_label, check_text, result_status, requires_supervisor_review, closure_ready",
      { count: "exact" })
    .eq("org_id", orgId).eq("property_id", round.data.property_id).eq("round_key", round.data.round_key)
    .order("check_order").order("check_id").limit(limit);
  if (error) return null;
  const checks = z.array(checkSchema).max(limit).safeParse(data);
  if (!checks.success || new Set(checks.data.map(row => row.check_id)).size !== checks.data.length) return null;
  const visible = checks.data.length;
  if (count !== null && (!Number.isSafeInteger(count) || count < visible)) return null;

  const date = new Intl.DateTimeFormat("es-CR", { dateStyle: "long", timeZone: "America/Costa_Rica" })
    .format(new Date(round.data.created_at));
  const coverage = count === null ? `${visible} controles visibles, total desconocido` :
    visible === 0 && count === 0 ? "Sin controles visibles" :
    `${visible} de ${count} controles${count > visible ? " · lectura parcial" : ""}`;
  const pending = checks.data.filter(row => row.result_status === "pending").length;
  const pendingLabel = visible ? ` Pendientes visibles: ${pending}.` : "";
  return {
    capability: "maintenance.priorities", label,
    coverage: `Ronda registrada el ${date} (Costa Rica). ${coverage}.${pendingLabel} Confirma el estado actual en sitio.`,
    items: checks.data.map(row => {
      const review = row.requires_supervisor_review === true ? "Requiere supervisión" :
        row.requires_supervisor_review === null ? "Supervisión por confirmar" : null;
      return {
        title: row.check_text,
        meta: [row.area_label, labels.get(row.result_status ?? "") ?? "Resultado por verificar", review]
          .filter(Boolean).join(" · "),
        detail: row.result_status === "pass" && row.closure_ready === true
          ? "Evidencia lista para revisar el cierre." : undefined,
      };
    }),
  };
}
