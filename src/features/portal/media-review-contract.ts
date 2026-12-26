export const mediaReviewMaxBytes = 4 * 1024 * 1024;
export const mediaReviewStates = {
  protect: "Proteger",
  verify: "Verificar",
  review_exact_copy: "Copia exacta",
  review_similarity: "Similitud visual",
  review_quality: "Revisar calidad",
  catalog: "Catalogar",
} as const;
export const mediaReviewProviders = {
  dropbox: "Dropbox", google_drive: "Google Drive", google_photos: "Google Fotos",
  gmail: "Gmail", eagle: "Eagle", local: "Local",
} as const;
export const mediaReviewKinds = {
  image: "Imagen", video: "Video", document: "Documento", audio: "Audio",
  archive: "Comprimido", other: "Otro",
} as const;
export const mediaReasons: Readonly<Record<string, string>> = Object.freeze({
  missing_subject: "Falta tema",
  unknown_size: "Tamaño sin medir",
  unknown_dimensions: "Dimensiones sin verificar",
  pending_usage_rights: "Derechos pendientes",
  missing_alt_es: "Falta texto alternativo en español",
  missing_alt_en: "Falta texto alternativo en inglés",
  canonical_original: "Original del catálogo",
  "hold:legal": "Protección legal", "hold:financial": "Evidencia financiera",
  "hold:identity": "Identidad", "hold:medical": "Información médica",
  "hold:evidence": "Evidencia", "hold:personal": "Material personal",
  "hold:published": "Material publicado",
  file_type_conflict: "Tipo de archivo en conflicto",
  identity_conflict: "Identidad sin confirmar",
  identical_bytes_same_account: "Bytes idénticos en la misma cuenta",
  no_verified_retained_original: "Original conservado sin verificar",
  retention_clearance_missing: "Falta validar retención",
  consumer_check_missing_or_stale: "Falta revisar usos del archivo",
  source_verification_missing_or_stale: "Identidad en la fuente por verificar",
  visual_similarity_requires_comparison: "Comparación visual pendiente",
  small_for_commercial_use: "Resolución reducida",
  dark_frame: "Muestra oscura",
  bright_frame: "Muestra sobreexpuesta",
  low_edge_detail: "Poco detalle",
  preview_failed: "No se pudo abrir la muestra",
  pdf_weak_text_layer: "Capa de texto débil",
  pdf_ocr_text_on_sample: "OCR encuentra texto en la muestra",
  pdf_ocr_unconfirmed: "OCR sin texto confirmado en la muestra",
  pdf_ocr_unavailable: "OCR no disponible",
});

export type MediaReviewState = keyof typeof mediaReviewStates;
type Provider = keyof typeof mediaReviewProviders;
type Kind = keyof typeof mediaReviewKinds;
export type MediaReviewScope = { orgId: string; propertyId: string | null };
export type MediaReviewItem = {
  key: string; provider: Provider; account: string; fileId: string; kind: Kind;
  status: MediaReviewState; reasonCodes: string[]; logicalBytes: number; retainedFileId?: string;
};
export type MediaReviewBatch = {
  asOf: string; scope: MediaReviewScope; items: MediaReviewItem[];
};
export type MediaDecisionCode = "keep" | "verify" | "review_cleanup";
export type MediaReviewDecision = { disposition: MediaDecisionCode; tags: string[] };
type Issue = "format" | "scope" | "identity" | "evidence";
export type MediaImport = { ok: true; data: MediaReviewBatch } | { ok: false; reason: Issue };
type DecisionMap = Record<string, MediaReviewDecision>;

function object(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}
function member<T extends object>(map: T, value: unknown): value is Extract<keyof T, string> {
  return typeof value === "string" && Object.hasOwn(map, value);
}
function token(value: unknown): value is string {
  return typeof value === "string" && /^[\p{L}\p{N}_.:@/-]{1,160}$/u.test(value);
}
function codeList(value: unknown): value is string[] {
  return Array.isArray(value) && value.length <= 32 && value.every(token);
}
function issue(reason: Issue): MediaImport {
  return { ok: false, reason };
}

export function readMediaReview(value: unknown, scope: MediaReviewScope): MediaImport {
  const raw = object(value);
  if (!raw || raw.schemaVersion !== 1 || raw.mode !== "recommendations_only" ||
    raw.measuredQuotaSavings !== null || !Array.isArray(raw.items) || raw.items.length > 2000 ||
    raw.reviewed !== raw.items.length || typeof raw.asOf !== "string" ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(raw.asOf) ||
    !Number.isFinite(Date.parse(raw.asOf))) return issue("format");

  const sourceScope = object(raw.scope);
  if (!sourceScope || !token(scope.orgId) || (scope.propertyId !== null && !token(scope.propertyId)) ||
    sourceScope.org_id !== scope.orgId || sourceScope.property_id !== scope.propertyId) return issue("scope");

  const items = new Map<string, MediaReviewItem>();
  for (const candidate of raw.items) {
    const row = object(candidate);
    if (!row || !member(mediaReviewProviders, row.provider) || !token(row.account_ref) ||
      !token(row.provider_file_id) || !member(mediaReviewStates, row.status) ||
      !codeList(row.labels) || !codeList(row.reasons) || !codeList(row.quality)) return issue("format");
    const typeLabels = row.labels.filter(label => label.startsWith("type:"));
    const kind = typeLabels[0]?.slice(5);
    if (typeLabels.length !== 1 || !member(mediaReviewKinds, kind) ||
      !row.labels.includes(`review:${row.status}`)) return issue("format");

    const key = JSON.stringify([row.provider, row.account_ref, row.provider_file_id]);
    if (items.has(key)) return issue("identity");
    const { retainedFileId, potentialLogicalBytes: bytes } = row;
    if (typeof bytes !== "number" || !Number.isSafeInteger(bytes) || bytes < 0) return issue("format");
    if (row.status === "review_exact_copy") {
      if (!token(retainedFileId) || retainedFileId === row.provider_file_id || bytes === 0 ||
        !row.reasons.includes("identical_bytes_same_account") ||
        row.reasons.some(code => code.startsWith("hold:") || code === "canonical_original")) return issue("evidence");
    } else if (bytes !== 0 || retainedFileId !== undefined) return issue("evidence");

    items.set(key, { key, provider: row.provider, account: row.account_ref, fileId: row.provider_file_id,
      kind, status: row.status, reasonCodes: [...new Set([...row.reasons, ...row.quality])], logicalBytes: bytes,
      ...(typeof retainedFileId === "string" ? { retainedFileId } : {}) });
  }

  for (const row of items.values()) {
    if (row.status !== "review_exact_copy") continue;
    const retained = items.get(JSON.stringify([row.provider, row.account, row.retainedFileId]));
    if (retained?.status !== "protect" || retained.kind !== row.kind ||
      !retained.reasonCodes.includes("canonical_original")) return issue("evidence");
  }
  return { ok: true, data: { asOf: raw.asOf, scope, items: [...items.values()] } };
}

export function canDraftMediaCleanup(batch: MediaReviewBatch, item: MediaReviewItem, now: number) {
  const age = now - Date.parse(batch.asOf);
  return item.status === "review_exact_copy" && age >= -5 * 60 * 1000 && age <= 30 * 24 * 60 * 60 * 1000;
}

export function parseMediaReviewTags(value: string): string[] | null {
  const tags = [...new Set(value.normalize("NFC").split(",").map(tag => tag.trim().toLowerCase()).filter(Boolean))];
  return tags.length <= 8 && tags.every(tag => /^[\p{L}\p{N}][\p{L}\p{N} _-]{0,39}$/u.test(tag)) ? tags : null;
}

export function mediaReviewDraft(batch: MediaReviewBatch, decisions: DecisionMap, now: number) {
  const rows = batch.items.flatMap(item => {
    const decision = decisions[item.key];
    if (!decision || !["keep", "verify", "review_cleanup"].includes(decision.disposition) ||
      (decision.disposition === "review_cleanup" && !canDraftMediaCleanup(batch, item, now))) return [];
    const tags = parseMediaReviewTags(decision.tags.join(","));
    if (!tags) return [];
    return [{ provider: item.provider, account_ref: item.account, provider_file_id: item.fileId,
      disposition: decision.disposition, tags }];
  });
  return { schemaVersion: 1, mode: "review_draft", batchAsOf: batch.asOf,
    scope: { org_id: batch.scope.orgId, property_id: batch.scope.propertyId }, decisions: rows };
}

export function mediaReviewSavings(items: MediaReviewItem[]) {
  const byAccount = new Map<string, { provider: Provider; account: string; bytes: bigint }>();
  for (const row of items) {
    if (row.status !== "review_exact_copy") continue;
    const key = JSON.stringify([row.provider, row.account]);
    const entry = byAccount.get(key) ?? { provider: row.provider, account: row.account, bytes: BigInt(0) };
    entry.bytes += BigInt(row.logicalBytes);
    byAccount.set(key, entry);
  }
  return [...byAccount.values()];
}
