"use client";
import { useId, useRef, useState } from "react";
import { copyPortalDraft } from "./portal-response-tools";
import {
  interventionIndex,
  interventionLink,
  interventionHandoff,
  interventionReference,
  matchingInterventions,
  type InterventionCatalog,
} from "./plan-interventions";
import styles from "./portal-general-plan.module.css";

export function PlanInterventionPicker({ catalog }: { catalog?: InterventionCatalog | null }) {
  const id = useId();
  const search = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("");
  const [priority, setPriority] = useState("");
  const [selected, setSelected] = useState("");
  const [copy, setCopy] = useState<{ id: string; message: string; manual: boolean } | null>(null);
  const candidates = catalog?.rows ?? [];
  const areas = [...new Set(candidates.flatMap(item => item.area ? [item.area] : []))];
  const rows = matchingInterventions(candidates, query).filter(item =>
    (!area || item.area === area) && (!priority || item.priority === priority));
  const filtered = Boolean(query || area || priority);
  function clearFilters() {
    setQuery("");
    setArea("");
    setPriority("");
    setSelected("");
    setCopy(null);
    search.current?.focus();
  }
  const row = rows.length === 1 ? rows[0] : rows.find((item) => item.id === selected);
  const draft = row && catalog ? interventionHandoff(row, catalog.revision) : "";
  const improvementRef = row && interventionReference(row.improvement);
  const simplificationRef = row && interventionReference(row.simplification);
  const copied = copy?.id === row?.id ? copy : null;
  async function copyForCase() {
    if (!row) return;
    const done = "Referencia copiada. Pégala en el caso que ya está abierto.";
    const message = await copyPortalDraft(draft, done);
    setCopy({ id: row.id, message, manual: message !== done });
  }
  return (
    <section className={styles.interventions} aria-labelledby={id + "-heading"}>
      <h3 id={id + "-heading"}>50 intervenciones del hotel</h3>
      {catalog ? (
        <>

          <label htmlFor={id + "-find"}>Buscar por tarea o número</label>
          <input
            id={id + "-find"}
            ref={search}
            type="search"
            placeholder="Por ejemplo, llegada, IP07 o S017"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelected("");
              setCopy(null);
            }}
          />
          <div className={styles.filters}>
            {areas.length > 0 && <div>
              <label htmlFor={id + "-area"}>Frente de trabajo</label>
              <select id={id + "-area"} value={area} onChange={event => { setArea(event.target.value); setSelected(""); setCopy(null); }}>
                <option value="">Todos los frentes</option>
                {areas.map(item => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>}
            <div>
              <label htmlFor={id + "-priority"}>Prioridad</label>
              <select id={id + "-priority"} value={priority} onChange={event => { setPriority(event.target.value); setSelected(""); setCopy(null); }}>
                <option value="">Todas las prioridades</option>
                <option value="P0">P0 · Riesgo para el servicio</option>
                <option value="P1">P1 · Traba operativa</option>
                <option value="P2">P2 · Evaluación</option>
              </select>
            </div>
          </div>
          <div className={styles.resultCount}>
            <p role="status">
              {rows.length === 0 ? "Ninguna coincidencia." : `${rows.length} de ${catalog.rows.length} intervenciones.`}
            </p>
            {filtered && <button type="button" onClick={clearFilters}>Limpiar filtros</button>}
          </div>
          {rows.length > 1 ? (
            <label>
              Elige una intervención
              <select
                value={selected}
                onChange={(event) => {
                  setSelected(event.target.value);
                  setCopy(null);
                }}
              >
                <option value="">Seleccionar</option>
                {rows.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.id} · {item.improvement}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          {row ? (
            <article aria-label={"Intervención " + row.id}>
              <h4>
                {row.id} · {row.improvement}
              </h4>
              <dl>
                <dt>Cuándo aplicarlo</dt>
                <dd>{row.trigger}</dd>
                <dt>Paso que se quita</dt>
                <dd>{row.simplification}</dd>
                <dt>Se cumple cuando</dt>
                <dd>{row.standard}</dd>
                <dt>Cómo comprobarlo</dt>
                <dd>{row.evidence}</dd>
                <dt>Quién lo lleva</dt>
                <dd>
                  {row.owner} · {row.priority}
                </dd>
              </dl>
              <div className={styles.links}>
                <button type="button" onClick={copyForCase}>
                  Copiar para el caso
                </button>
                {improvementRef && <a href={improvementRef.href} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Mejora {improvementRef.code}</a>}
                {simplificationRef && <a href={simplificationRef.href} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Regla {simplificationRef.code}</a>}
                <a
                  href={interventionLink(row.id)}
                  target="_blank"
                  rel="noopener noreferrer"
                  referrerPolicy="no-referrer"
                >
                  Ver fila original
                </a>
              </div>
              {copied ? (
                <>
                  <p role="status">{copied.message}</p>
                  {copied.manual ? (
                    <div>
                      <label htmlFor={id + "-draft"}>Texto para copiar</label>
                      <textarea
                        id={id + "-draft"}
                        value={draft}
                        rows={5}
                        readOnly
                        onFocus={(event) => event.currentTarget.select()}
                      />
                      <div className={styles.links}>
                        <a download={`TORO-${row.id}.txt`} href={"data:text/plain;charset=utf-8," + encodeURIComponent(draft)}>
                          Descargar solo esta ficha (.txt)
                        </a>
                      </div>
                    </div>
                  ) : null}
                </>
              ) : null}
            </article>
          ) : null}
        </>
      ) : catalog === null ? (
        <p role="status">No se pudo leer la lista completa. Puedes abrir el original.</p>
      ) : null}
      <div className={styles.links}>
        <a
          href={interventionIndex}
          target="_blank"
          rel="noopener noreferrer"
          referrerPolicy="no-referrer"
        >
          Ver la matriz en el catálogo oficial
        </a>
      </div>
    </section>
  );
}
