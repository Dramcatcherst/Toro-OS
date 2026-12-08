"use client";
import { useId, useState } from "react";
import { copyPortalDraft } from "./portal-response-tools";
import {
  interventionIndex,
  interventionLink,
  interventionHandoff,
  matchingInterventions,
  type InterventionCatalog,
} from "./plan-interventions";
import styles from "./portal-general-plan.module.css";

export function PlanInterventionPicker({ catalog }: { catalog?: InterventionCatalog | null }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("");
  const [copy, setCopy] = useState<{ id: string; message: string; manual: boolean } | null>(null);
  const rows = catalog ? matchingInterventions(catalog.rows, query) : [];
  const row = rows.length === 1 ? rows[0] : rows.find((item) => item.id === selected);
  const draft = row && catalog ? interventionHandoff(row, catalog.revision) : "";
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
          <p>Busca tu tarea para ver qué cambia y cómo comprobarlo.</p>
          <label htmlFor={id + "-find"}>Buscar por tarea o número</label>
          <input
            id={id + "-find"}
            type="search"
            placeholder="Por ejemplo, llegada o IP07"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelected("");
              setCopy(null);
            }}
          />
          <p role="status">
            {rows.length === 0
              ? "Ninguna coincidencia. Prueba otra palabra o número."
              : `${rows.length} de ${catalog.rows.length} intervenciones.`}
          </p>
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
                <dt>Cuándo aplicarlo</dt>
                <dd>{row.trigger}</dd>
              </dl>
              <div className={styles.links}>
                <button type="button" onClick={copyForCase}>
                  Copiar para el caso
                </button>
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
                    <label>
                      Texto para copiar
                      <textarea
                        value={draft}
                        rows={5}
                        readOnly
                        onFocus={(event) => event.currentTarget.select()}
                      />
                    </label>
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
