"use client";
import { Children, useState, type ReactNode } from "react";
import styles from "./hotel-commerce.module.css";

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
  const term = searchable(value);
  const visible = Children.toArray(children).filter((_row, index) =>
    searchable(search[index] ?? "").includes(term),
  );
  return (
    <details className={styles.list}>
      <summary>
        {title} ({search.length})
      </summary>
      {search.length > 5 ? (
        <label>
          Filtrar esta lista
          <input type="search" value={value} onChange={(event) => setValue(event.target.value)} />
        </label>
      ) : null}
      {visible.length ? <ul>{visible}</ul> : <p role="status">Sin coincidencias para esta búsqueda.</p>}
    </details>
  );
}
