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

// These actions only navigate to headings already present in the active workspace.
const moneyShortcuts = [
  { target: "portal-cash-heading", label: "Ir al conteo manual de caja",
    terms: ["caja", "conteo", "conteo manual", "conteo de caja", "conteo manual de caja", "contar efectivo", "crc", "usd", "billetes", "monedas"] },
  { target: "portal-finance-read", label: "Ir a Kross financiero",
    terms: ["kross financiero", "historico de kross", "historico kross", "historico mensual de kross"] },
] as const;
export type MoneyTarget = typeof moneyShortcuts[number]["target"];

export function findMoneyShortcut(query: string, hasKrossFinance: boolean) {
  const term = normalize(query).replace(/\s+/g, " ");
  return moneyShortcuts.find(shortcut =>
    (shortcut.target === "portal-cash-heading" || hasKrossFinance) && shortcut.terms.some(word => word === term));
}

export function PortalFinder({ sections, links, catalogue, openSection, searchCatalogue, hasKrossFinance, openMoney }: {
  sections: Section[]; links: ToolLink[]; catalogue: ToolCatalogueItem[]; openSection: (tab: PortalTab) => void;
  searchCatalogue: (query: string) => void;
  hasKrossFinance: boolean; openMoney: (target: MoneyTarget) => void;
}) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const resultId = useId();
  useEffect(() => {
    if (window.location.hash === "#portal-finder-input") input.current?.focus();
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
  const words = term.split(/\s+/);
  const containsWords = (value: string) => {
    const text = normalize(value);
    return words.every(word => text.includes(word));
  };
  const matches = term ? sections.filter(section => containsWords(section.label + " " + section.keywords)) : [];
  const shortcut = findMoneyShortcut(query, hasKrossFinance);
  const tools = term ? links.flatMap(link => {
    const item = getToolPresentation(link);
    if (!link.url || !containsWords([item.name, item.title, item.category, link.label, ...item.keywords].join(" "))) return [];
    const exact = [item.name, item.title, link.label].some(name => normalize(name) === term);
    return [{ link, item, exact }];
  }).sort((a, b) => Number(b.exact) - Number(a.exact)) : [];
  const toolsFirst = tools[0]?.exact && !matches.some(section => normalize(section.label) === term);
  const open = focused && Boolean(term);
  const [expandedQuery, setExpandedQuery] = useState("");
  const visibleTools = expandedQuery === term ? tools : tools.slice(0, 8);
  const catalogueHits = open && catalogue.length ? selectToolCatalogue(catalogue, { ...initialToolCatalogueFilters, query }).filteredTotal : 0;
  const sectionResults = matches.length > 0 && <>
    <h2>Secciones</h2>
    {matches.map(section => <button type="button" key={section.key} onClick={() => { setQuery(""); openSection(section.key); }}>
      <span>{section.label}</span><ArrowRight size={16} aria-hidden="true" />
    </button>)}
  </>;

  return <div className={styles.finder} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
  }} onKeyDown={event => {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      setQuery("");
      input.current?.focus();
      return;
    }
    if (!open || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const fromInput = event.target === input.current;
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key) || (fromInput && ["Home", "End"].includes(event.key))) return;
    const options = Array.from(list.current?.querySelectorAll<HTMLElement>("button,a") ?? []);
    if (!options.length) return;
    const index = options.indexOf(event.target as HTMLElement);
    if (!fromInput && index < 0) return;
    event.preventDefault();
    if (event.key === "ArrowUp" && index === 0) { input.current?.focus(); return; }
    const last = options.length - 1;
    const next = event.key === "Home" ? 0 : event.key === "End" ? last
      : event.key === "ArrowDown" ? Math.min(index + 1, last) : fromInput ? last : index - 1;
    options[next].focus();
  }}>
    <form role="search" aria-label="Búsqueda del Portal" onSubmit={event => {
      event.preventDefault();
      list.current?.querySelector<HTMLElement>("button,a")?.click();
    }}>
      <Search size={17} aria-hidden="true" />
      <input ref={input} id="portal-finder-input" type="search" aria-label="Buscar secciones y herramientas" placeholder="Buscar en TORO…"
        value={query} aria-controls={open ? resultId : undefined} onFocus={() => setFocused(true)}
        onChange={event => { setQuery(event.target.value); setExpandedQuery(""); }} />
      {!query && <kbd aria-hidden="true">⌘ / Ctrl K</kbd>}
      {query && <button type="button" aria-label="Borrar búsqueda" onClick={() => { setQuery(""); input.current?.focus(); }}><X size={16} aria-hidden="true" /></button>}
    </form>
    {open && <div className={styles.finderResults} id={resultId} ref={list} role="region" aria-label="Resultados de búsqueda">
      {shortcut && <button type="button" onClick={() => { setQuery(""); openMoney(shortcut.target); }}>
        <span>{shortcut.label}</span><ArrowRight size={16} aria-hidden="true" />
      </button>}
      {!toolsFirst && sectionResults}
      {tools.length > 0 && <h2>Accesos directos</h2>}
      {visibleTools.map(({ link, item }) => {
        const external = link.url.startsWith("https://");
        return <a key={link.id} href={link.url} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} referrerPolicy={external ? "no-referrer" : undefined}>
          <span>{item.name}{item.title !== item.name && <small>{item.title}</small>}{external && <span className={styles.srOnly}> · abre otra pestaña</span>}</span>
          {external ? <ArrowUpRight size={16} aria-hidden="true" /> : <ArrowRight size={16} aria-hidden="true" />}
        </a>;
      })}
      {visibleTools.length < tools.length && <button type="button" onClick={() => {
        setExpandedQuery(term);
        requestAnimationFrame(() => list.current?.querySelectorAll<HTMLElement>("a")[visibleTools.length]?.focus());
      }}>Ver {tools.length - visibleTools.length} accesos más</button>}
      {toolsFirst && sectionResults}
      {catalogueHits > 0 && <button type="button" onClick={() => { setQuery(""); searchCatalogue(query); }}>
        <span>{catalogueHits === 1 ? "Ver una ficha en el catálogo" : `Ver ${catalogueHits} fichas en el catálogo`}<small>Conservar el filtro «{query}»</small></span>
        <ArrowRight size={16} aria-hidden="true" /></button>}
      {!shortcut && matches.length === 0 && tools.length === 0 && catalogueHits === 0 && <p role="status">Sin resultados para «{query}».</p>}
    </div>}
  </div>;
}
