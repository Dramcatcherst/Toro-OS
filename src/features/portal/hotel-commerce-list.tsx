"use client";
import { Children, useId, useRef, useState, type ReactNode } from "react";
import styles from "./hotel-commerce.module.css";

const pageSize = 12;
const searchable = (value: string) =>
  value.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("es").trim();

export function CommerceList({
  title,
  search,
  children,
}: {
  title: string;
  search: string[];
  children: ReactNode;
}) {
  const [value, setValue] = useState("");
  const [page, setPage] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  const terms = searchable(value).split(/\s+/).filter(Boolean);
  const visible = Children.toArray(children).filter((_row, index) => {
    const content = searchable(search[index] ?? "");
    return terms.every(term => content.includes(term));
  });
  const lastPage = Math.max(0, Math.ceil(visible.length / pageSize) - 1);
  const currentPage = Math.min(page, lastPage);
  const start = currentPage * pageSize;
  const end = Math.min(start + pageSize, visible.length);
  function filter(query: string) {
    setValue(query);
    setPage(0);
  }
  return (
    <details className={styles.list}>
      <summary>{title} ({search.length})</summary>
      {search.length > 5 && (
        <div className={styles.filter}>
          <label>
            Filtrar esta lista
            <input ref={input} type="search" value={value} aria-controls={listId}
              onChange={event => filter(event.target.value)} />
          </label>
          {value && <button type="button" onClick={() => { filter(""); input.current?.focus(); }}>Limpiar filtro</button>}
        </div>
      )}
      <div id={listId}>
        <p role="status" aria-atomic="true">
          {!visible.length ? "Sin coincidencias para esta búsqueda." :
            (lastPage > 0 || terms.length > 0) ? `Mostrando ${start + 1}–${end} de ${visible.length} resultados.` : null}
        </p>
        {lastPage > 0 && (
          <div className={styles.pageControls} role="group" aria-label={`Páginas de ${title.toLowerCase()}`}>
            <button type="button" aria-disabled={currentPage === 0}
              onClick={() => setPage(Math.max(0, currentPage - 1))}>Anterior</button>
            <button type="button" aria-disabled={currentPage === lastPage}
              onClick={() => setPage(Math.min(lastPage, currentPage + 1))}>Siguiente</button>
          </div>
        )}
        {visible.length > 0 && <ul>{visible.slice(start, end)}</ul>}
      </div>
    </details>
  );
}
