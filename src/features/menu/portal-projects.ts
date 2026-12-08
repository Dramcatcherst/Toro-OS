import type { CanonicalBrainReadSlice } from "@/features/brain/canonical-read";

export function projectPercent(value: unknown): number | null {
  const number = typeof value === "string" && /^\d+(?:\.\d+)?$/.test(value.trim())
    ? Number(value) : value;
  return typeof number === "number" && Number.isFinite(number) && number >= 0 && number <= 100 ? number : null;
}

/** Project evidence already authorized by the canonical reader; no original-document resolver. */
export function portalProjectFocus(slice: CanonicalBrainReadSlice, label: string) {
  return {
    capability: "projects.status",
    label,
    organizationLabel: slice.organization.label,
    readAt: slice.generatedAt,
    coverage: `Cobertura parcial de ${slice.projects.length} ${slice.projects.length === 1 ? "proyecto" : "proyectos"} en el lote (tope 25), total organizacional desconocido.`,
    items: slice.projects.map(project => ({
      title: project.label,
      meta: [project.status, project.priority].filter(Boolean).join(" · "),
      detail: project.needsRevalidation ? "Requiere revalidación." : undefined,
      progress: {
        percent: projectPercent(project.completionPct),
        needsRevalidation: project.needsRevalidation,
        blocked: project.status?.trim().toUpperCase() === "BLOCKED",
      },
      evidence: {
        source: "operations.projects · Supabase / TORO",
        reportedSource: project.sourceSystem ?? "No informada",
        observedAt: project.updatedAt,
        readAt: slice.generatedAt,
      },
    })),
  };
}
