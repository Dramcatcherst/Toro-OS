"use client";

import { useId, useRef, useState } from "react";
import {
  canDraftMediaCleanup, mediaReasons, mediaReviewDraft, mediaReviewKinds, mediaReviewMaxBytes,
  mediaReviewProviders, mediaReviewSavings, mediaReviewStates, parseMediaReviewTags, readMediaReview,
  type MediaDecisionCode, type MediaReviewBatch, type MediaReviewDecision, type MediaReviewScope,
} from "./media-review-contract";
import styles from "./media-review-inbox.module.css";

const pageSize = 10;
const issueLabels = {
  format: "El archivo no corresponde a un informe válido de Media Master.",
  scope: "El informe pertenece a otra organización o a otra propiedad.",
  identity: "El informe contiene referencias duplicadas. Vuelve a generarlo.",
  evidence: "El informe incluye propuestas de limpieza sin respaldo verificable.",
};
const decisionLabels: Record<MediaDecisionCode, string> = {
  keep: "Conservar", verify: "Pedir verificación", review_cleanup: "Proponer limpieza",
};
function readableBytes(bytes: bigint) {
  const scales = [[1000000000000, "TB"], [1000000000, "GB"], [1000000, "MB"], [1000, "KB"]] as const;
  for (const [scale, unit] of scales) {
    const divisor = BigInt(scale);
    if (bytes >= divisor) return new Intl.NumberFormat("es-CR", { maximumFractionDigits: 1 })
      .format(Number(bytes * BigInt(10) / divisor) / 10) + " " + unit;
  }
  return `${bytes} B`;
}

export function MediaReviewInbox({ scope, scopeLabel }: { scope: MediaReviewScope; scopeLabel: string }) {
  const id = useId();
  const operation = useRef(0);
  const [batch, setBatch] = useState<MediaReviewBatch | null>(null);
  const [loadedAt, setLoadedAt] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [stateFilter, setStateFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [disposition, setDisposition] = useState<MediaDecisionCode>("verify");
  const [tagText, setTagText] = useState("");
  const [decisions, setDecisions] = useState<Record<string, MediaReviewDecision>>({});
  const [notice, setNotice] = useState("");
  const saved = Object.keys(decisions).length;

  async function openBatch(file?: File) {
    if (!file) return;
    const current = ++operation.current;
    setError("");
    if (file.size > mediaReviewMaxBytes) {
      setLoading(false);
      setError("El informe supera el límite de 4 MB.");
      return;
    }
    setLoading(true);
    try {
      const read = readMediaReview(JSON.parse(await file.text()), scope);
      if (current !== operation.current) return;
      if (!read.ok) { setError(issueLabels[read.reason]); return; }
      setLoadedAt(Date.now());
      setBatch(read.data);
    } catch {
      if (current === operation.current) setError(issueLabels.format);
    } finally {
      if (current === operation.current) setLoading(false);
    }
  }
  function closeBatch() {
    operation.current++;
    setBatch(null);
    setSearch("");
    setStateFilter("all");
    setPage(0);
    setDecisions({});
    setSelected(null);
    setError("");
    setNotice("");
  }
  function downloadDraft() {
    if (!batch) return;
    const draft = mediaReviewDraft(batch, decisions, Date.now());
    if (!draft.decisions.length) {
      setNotice("Revisa los borradores vencidos antes de descargarlos.");
      return;
    }
    const url = URL.createObjectURL(new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "TORO_Media_Master_Borrador.json";
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    setNotice(draft.decisions.length < saved ? "Se descargó el borrador sin las propuestas de limpieza vencidas." : "Borrador descargado.");
  }

  if (!batch) return <section className={styles.panel} aria-labelledby={`${id}-title`}>
    <header><h2 id={`${id}-title`}>Revisión de archivos</h2><span>{scopeLabel}</span></header>
    <p>Abre un informe JSON de Media Master para revisar fotos, videos y documentos de este ámbito. El archivo se procesa en este navegador.</p>
    <label className={styles.open}>Abrir informe JSON<input aria-label="Abrir informe JSON" type="file" disabled={loading} accept=".json,application/json"
      onChange={event => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ""; void openBatch(file); }} /></label>
    {loading ? <p role="status">Leyendo informe…</p> : null}
    {error ? <p role="alert" className={styles.error}>{error}</p> : null}
  </section>;

  const term = search.trim().toLowerCase();
  const matching = batch.items.filter(item => (stateFilter === "all" || item.status === stateFilter) &&
    (!term || [item.fileId, item.account, mediaReviewProviders[item.provider], mediaReviewKinds[item.kind],
      ...item.reasonCodes.map(code => mediaReasons[code] ?? "")].some(value => value.toLowerCase().includes(term))));
  const pages = Math.max(1, Math.ceil(matching.length / pageSize));
  const visible = matching.slice(page * pageSize, (page + 1) * pageSize);
  const active = selected ? batch.items.find(item => item.key === selected) : undefined;
  const savings = mediaReviewSavings(batch.items);
  const tags = parseMediaReviewTags(tagText);
  const mayDraftCleanup = active ? canDraftMediaCleanup(batch, active, loadedAt) : false;

  return <section className={styles.panel} aria-labelledby={`${id}-title`}>
    <header><h2 id={`${id}-title`}>Revisión de archivos</h2><span>{scopeLabel}</span></header>
    <p>{batch.items.length} archivos en el lote del {batch.asOf.slice(0, 10)} · {saved} decisiones en borrador</p>
    {savings.length ? <details className={styles.savings}><summary>Espacio potencial de las copias exactas</summary>
      <ul>{savings.map(entry => <li key={JSON.stringify([entry.provider, entry.account])}>
        {mediaReviewProviders[entry.provider]} · {entry.account} · {readableBytes(entry.bytes)}
      </li>)}</ul><p>La cuota recuperada se confirma en el proveedor.</p></details> : null}
    <div className={styles.filters}>
      <label>Buscar<input type="search" maxLength={160} placeholder="Referencia, proveedor o hallazgo" value={search}
        onChange={event => { setSearch(event.currentTarget.value); setPage(0); setSelected(null); }} /></label>
      <label>Estado<select value={stateFilter}
        onChange={event => { setStateFilter(event.currentTarget.value); setPage(0); setSelected(null); }}>
        <option value="all">Todos</option>
        {Object.entries(mediaReviewStates).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select></label>
    </div>
    <div className={styles.records}>
      <div className={styles.results}>
        <p role="status">{matching.length} coincidencias</p>
        {visible.length ? <ul className={styles.list}>{visible.map(item => <li key={item.key}>
          <button type="button" aria-pressed={selected === item.key} className={styles.row}
            onClick={() => { setSelected(item.key); setTagText(decisions[item.key]?.tags.join(", ") ?? "");
              setDisposition(decisions[item.key]?.disposition ?? "verify"); setNotice(""); }}>
            <strong>{mediaReviewKinds[item.kind]} · {item.fileId}</strong>
            <span>{mediaReviewProviders[item.provider]} · {mediaReviewStates[item.status]}
              {decisions[item.key] ? ` · ${decisionLabels[decisions[item.key].disposition]}` : ""}</span>
          </button></li>)}</ul> : <p>No hay archivos con estos filtros.</p>}
        {pages > 1 ? <nav aria-label="Páginas de revisión" className={styles.controls}>
          <button type="button" disabled={page === 0} onClick={() => { setPage(page - 1); setSelected(null); }}>Anterior</button>
          <span>{page + 1} de {pages}</span>
          <button type="button" disabled={page + 1 >= pages} onClick={() => { setPage(page + 1); setSelected(null); }}>Siguiente</button>
        </nav> : null}
      </div>
      {active ? <div className={styles.preview}>
        <h3>{mediaReviewKinds[active.kind]} · {active.fileId}</h3>
        <p>{mediaReviewProviders[active.provider]} · {active.account} · {mediaReviewStates[active.status]}</p>
        {active.retainedFileId ? <p>Original conservado según el informe · {active.retainedFileId}</p> : null}
        {active.reasonCodes.length ? <ul>{active.reasonCodes.map(reason =>
          <li key={reason}>{Object.hasOwn(mediaReasons, reason) ? mediaReasons[reason] : "Hallazgo sin descripción en esta versión"}</li>)}</ul> : null}
        {active.status === "review_exact_copy" && !mayDraftCleanup ? <p>El informe debe actualizarse antes de proponer limpieza.</p> : null}
        <label>Decisión<select value={disposition} onChange={event => {
          const value = event.currentTarget.value;
          if (value === "keep" || value === "verify" || value === "review_cleanup") setDisposition(value);
        }}>
          <option value="verify">{decisionLabels.verify}</option>
          <option value="keep">{decisionLabels.keep}</option>
          {mayDraftCleanup ? <option value="review_cleanup">{decisionLabels.review_cleanup}</option> : null}
        </select></label>
        <label>Etiquetas propuestas<input value={tagText} onChange={event => setTagText(event.currentTarget.value)}
          aria-invalid={!tags} maxLength={335} placeholder="Separadas por comas" /></label>
        {!tags ? <p className={styles.error}>Usa hasta 8 etiquetas de 40 caracteres con letras, números, espacios o guiones.</p> : null}
        <button type="button" disabled={!tags || (disposition === "review_cleanup" && !mayDraftCleanup)}
          onClick={() => {
            if (!tags) return;
            if (disposition === "review_cleanup" && !canDraftMediaCleanup(batch, active, Date.now())) {
              setNotice("Actualiza el informe antes de proponer limpieza.");
              return;
            }
            setDecisions(previous => ({ ...previous, [active.key]: { disposition, tags } }));
            setNotice("Decisión guardada en el borrador.");
          }}>Guardar decisión</button>
        {decisions[active.key] ? <button type="button" onClick={() => {
          setDecisions(previous => Object.fromEntries(Object.entries(previous).filter(([key]) => key !== active.key)));
          setDisposition("verify");
          setTagText("");
          setNotice("Decisión retirada del borrador.");
        }}>Quitar decisión</button> : null}
      </div> : <p className={styles.hint}>Selecciona un archivo para revisar los hallazgos y preparar una decisión.</p>}
    </div>
    <div className={styles.controls}>
      <button type="button" disabled={!saved} onClick={downloadDraft}>Descargar borrador</button>
      <button type="button" onClick={closeBatch}>{saved ? "Cerrar lote y descartar borradores" : "Cerrar lote"}</button>
    </div>
    <p role="status">{notice}</p>
  </section>;
}
