"use client";

import { createContext, useContext, useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { PortalCase } from "./portal-case";
import type { PortalView } from "./portal-navigation-state";
import { PortalCasePanel, confidenceLabel } from "./portal-case-panel";
import { formatAttentionDate } from "@/features/attention/owner-attention-presentation";
import { workLabel, resolvePortalWorkFocus } from "./portal-work-state";
import styles from "./portal-work.module.css";

const historyField = "toroCaseEntry";
const historyEvent = "toro:case-history";
type HistoryEntry = { ref: string; view: PortalView; opener: HTMLElement; fallback: HTMLElement | null; scrollX: number; scrollY: number };
type CaseActions = { activeRef: string | null; open: (ref: string, opener: HTMLElement) => void };
const CaseContext = createContext<CaseActions | null>(null);
function historySnapshot(): string | null {
  const value: unknown = window.history.state?.[historyField];
  return typeof value === "string" ? value : null;
}
function subscribe(listener: () => void) {
  window.addEventListener("popstate", listener);
  window.addEventListener(historyEvent, listener);
  return () => { window.removeEventListener("popstate", listener); window.removeEventListener(historyEvent, listener); };
}
export function notifyPortalCaseNavigation() { window.dispatchEvent(new Event(historyEvent)); }

/** Same-document navigation only. History contains a nonce, never a case ref or data. */
export function PortalCaseWorkspace({ items, activeView, children, enabled = true, showReference = true }: { items: readonly PortalCase[]; activeView: PortalView; children: ReactNode; enabled?: boolean; showReference?: boolean }) {
  const [entries, setEntries] = useState<ReadonlyMap<string, HistoryEntry>>(() => new Map());
  const key = useSyncExternalStore(subscribe, historySnapshot, () => null);
  const entry = key ? entries.get(key) : undefined;
  const selected = entry?.view === activeView ? resolvePortalWorkFocus(items,entry.ref) : undefined;
  const selectedRef = selected?.ref ?? null;
  const heading = useRef<HTMLHeadingElement>(null);
  const pane = useRef<HTMLElement>(null);
  const previous = useRef<HistoryEntry | null>(null);
  const closing = useRef(false);
  const id = useId();

  useEffect(() => {
    closing.current = false;
    const previousEntry = previous.current;
    previous.current = selectedRef && entry ? entry : null;
    const frame = window.requestAnimationFrame(() => {
      if (selectedRef) {
        if (pane.current) { pane.current.scrollTop = 0; pane.current.scrollLeft = 0; }
        heading.current?.focus({ preventScroll: true });
        if (window.matchMedia("(max-width: 1023px)").matches) pane.current?.scrollIntoView({ block: "start" });
      } else if (previousEntry?.view === activeView) {
        const target = previousEntry.opener.isConnected && previousEntry.opener.getClientRects().length
          ? previousEntry.opener : previousEntry.fallback;
        target?.focus({ preventScroll: true });
        window.scrollTo({ left: previousEntry.scrollX, top: previousEntry.scrollY, behavior: "instant" });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [selectedRef, entry, activeView, key]);

  function open(ref: string, opener: HTMLElement) {
    if (!resolvePortalWorkFocus(items,ref)) return;
    if (selectedRef === ref) { heading.current?.focus(); return; }
    // One detail entry per list visit; switching objects must still close in one step.
    const replaceEntry = Boolean(selectedRef && entry && key && historySnapshot() === key);
    const token = window.crypto.randomUUID();
    const next: HistoryEntry = { ref, view: activeView, opener, fallback: opener.closest<HTMLElement>("[data-work-list]"),
      scrollX: window.scrollX, scrollY: window.scrollY };
    setEntries(current => {
      const copy = new Map(current);
      copy.set(token, next);
      // Discarding an old nonce can only return to the list, never to another object.
      while (copy.size > 128) copy.delete(copy.keys().next().value!);
      return copy;
    });
    if (replaceEntry) window.history.replaceState({ [historyField]: token }, "", window.location.href);
    else window.history.pushState({ [historyField]: token }, "", window.location.href);
    notifyPortalCaseNavigation();
  }
  function close() {
    if (!entry || !key || historySnapshot() !== key || closing.current) return;
    closing.current = true;
    window.history.back();
  }

  if (!enabled) return <>{children}</>;
  return <CaseContext.Provider value={{ activeRef: selectedRef, open }}>
    <div className={styles.caseWorkspace} data-case-open={Boolean(selected)}>
      <div className={styles.caseMain}>{children}</div>
      {selected ? <aside ref={pane} className={styles.casePane} aria-labelledby={`${id}-title`} data-case-ref={showReference ? selected.ref : undefined}
        onKeyDown={event => { if (event.key === "Escape") { event.preventDefault(); close(); } }}>
        <button type="button" className={styles.returnButton} onClick={close}><ArrowLeft size={18} aria-hidden="true" />Volver a la lista</button>
        <h2 ref={heading} tabIndex={-1} id={`${id}-title`}>{selected.title}</h2>
        <PortalCasePanel item={selected} showReference={showReference} />
      </aside> : null}
    </div>
  </CaseContext.Provider>;
}

export function PortalCaseRow({ item, showReference=true }: { item: PortalCase; showReference?: boolean }) {
  const context = useContext(CaseContext);
  const copy = <><span className={styles.priority} data-priority={item.priority.toLowerCase()}>{workLabel(item.priority)}</span>
    <span className={styles.rowCopy}><strong>{item.title}</strong>
      <span className={styles.rowMeta}><span>{workLabel(item.workState)}</span><span>{item.owner ?? "Responsable por verificar"}</span>{item.kind==="project"?<span>Avance: {item.completionPct===null||item.completionPct===undefined?"Sin medición":Math.round(item.completionPct)+"%"}</span>:<span>{formatAttentionDate(item.dueDate)}</span>}</span>
      <span className={styles.rowSource}>{item.kind === "task" ? (item.scope==="organization"?"Empresa · ":"")+(item.area ?? "Tarea") : item.kind==="project"?"Proyecto":"Seguimiento"}<span aria-hidden="true"> · </span>{confidenceLabel[item.confidence]}</span>
    </span><ArrowRight size={16} aria-hidden="true" /></>;
  // Standalone existing consumers retain a native, accessible detail without another store.
  return context ? <button type="button" className={styles.caseRow} data-case-ref={showReference ? item.ref : undefined} aria-expanded={context.activeRef === item.ref}
    onClick={event => context.open(item.ref, event.currentTarget)}>{copy}</button>
    : <details className={styles.inlineCase}><summary className={styles.caseRow}>{copy}</summary><PortalCasePanel item={item} showReference={showReference}/></details>;
}
