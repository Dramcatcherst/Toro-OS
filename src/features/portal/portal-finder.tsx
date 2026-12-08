"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Search, X } from "lucide-react";
import { getToolPresentation } from "@/features/tools/portal-tool-links";
import { initialToolCatalogueFilters, selectToolCatalogue } from "@/features/tools/portal-tool-catalogue";
import type { ToolCatalogueItem, ToolLink } from "@/features/tools/directory";
import type { PortalTab } from "./portal-tabs";
import styles from "./portal.module.css";

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

type Section = { key: PortalTab; label: string; keywords: string };

export function PortalFinder({ sections, links, catalogue, openSection, searchCatalogue }: {
  sections: Section[]; links: ToolLink[]; catalogue: ToolCatalogueItem[]; openSection: (tab: PortalTab) => void;
  searchCatalogue: (query: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const resultId = useId();
  useEffect(() => {
    function shortcut(event: globalThis.KeyboardEvent) {
      if (event.key.toLowerCase() === "k" && (event.ctrlKey || event.metaKey) && !event.altKey) {
        event.preventDefault();
        input.current?.focus();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  const term = normalize(query);
  const matches = sections.filter(section => normalize(section.label + " " + section.keywords).includes(term));
  const tools = links.filter(link => {
    const item = getToolPresentation(link);
    return link.url && normalize([item.name, item.title, item.category, link.label, ...item.keywords].join(" ")).includes(term);
  });
  const open = focused && Boolean(term);
  const catalogueHits = open && catalogue.length ? selectToolCatalogue(catalogue, { ...initialToolCatalogueFilters, query }).filteredTotal : 0;

  return <div className={styles.finder} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
  }} onKeyDown={event => {
    if (event.key === "Escape") { event.stopPropagation(); setQuery(""); input.current?.focus(); }
  }}>
    <form role="search" aria-label="Búsqueda del Portal" onSubmit={event => {
      event.preventDefault();
      list.current?.querySelector<HTMLElement>("button,a")?.focus();
    }}>
      <Search size={17} aria-hidden="true" />
      <input ref={input} type="search" aria-label="Buscar secciones y herramientas" placeholder="Buscar en TORO…"
        value={query} aria-controls={open ? resultId : undefined} onFocus={() => setFocused(true)}
        onChange={event => setQuery(event.target.value)} onKeyDown={event => {
          if (open && event.key === "ArrowDown") { event.preventDefault(); list.current?.querySelector<HTMLElement>("button,a")?.focus(); }
        }} />
      {!query && <kbd aria-hidden="true">⌘ / Ctrl K</kbd>}
      {query && <button type="button" aria-label="Borrar búsqueda" onClick={() => { setQuery(""); input.current?.focus(); }}><X size={16} aria-hidden="true" /></button>}
    </form>
    {open && <div className={styles.finderResults} id={resultId} ref={list} aria-label="Resultados de búsqueda">
      {matches.map(section => <button type="button" key={section.key} onClick={() => { setQuery(""); openSection(section.key); }}>
        <span>{section.label}<small>Sección del Portal</small></span><ArrowRight size={16} aria-hidden="true" />
      </button>)}
      {tools.slice(0, 8).map(link => {
        const item = getToolPresentation(link);
        const external = link.url.startsWith("https://");
        return <a key={link.id} href={link.url} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
          <span>{item.name}<small>{item.title}{external ? " · abre otra pestaña" : ""}</small></span><ArrowUpRight size={16} aria-hidden="true" />
        </a>;
      })}
      {catalogueHits > 0 && <button type="button" onClick={() => { setQuery(""); searchCatalogue(query); }}>
        <span>{catalogueHits === 1 ? "Ver una ficha en el catálogo" : `Ver ${catalogueHits} fichas en el catálogo`}<small>Conservar el filtro «{query}»</small></span>
        <ArrowRight size={16} aria-hidden="true" /></button>}
      {matches.length === 0 && tools.length === 0 && catalogueHits === 0 && <p role="status">Sin resultados para «{query}».</p>}
    </div>}
  </div>;
}
