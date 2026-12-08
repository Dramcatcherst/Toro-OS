"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Link2 } from "lucide-react";
import { portalTabPath, requestedPortalTab } from "./portal-tabs";
import guide from "./portal-access-guide.module.css";

const pagePaths = { overview: "/portal", "my-toro": "/my-toro", tools: "/my-toro/herramientas", brain: "/brain" } as const;
type HeaderPage = keyof typeof pagePaths;

export function cleanSectionPath(page: HeaderPage, activeTab?: string) {
  return page === "overview" ? portalTabPath(requestedPortalTab(activeTab) ?? "home") : pagePaths[page];
}

/** The workbench exposes the tab actually permitted for this session in data-view. */
export function PortalSectionLink({ page }: { page: HeaderPage }) {
  const [manualUrl, setManualUrl] = useState("");
  const [feedback, setFeedback] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  useEffect(() => {
    if (manualUrl) {
      input.current?.focus();
      input.current?.select();
    }
  }, [manualUrl]);

  async function copyLink() {
    const activeTab = document.querySelector<HTMLElement>("#portal-content [data-view]")?.dataset.view;
    const url = new URL(cleanSectionPath(page, activeTab), window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setManualUrl("");
      setFeedback("Enlace copiado. Pégalo en el navegador que quieras usar.");
    } catch {
      setFeedback("Copia el enlace seleccionado y pégalo en tu navegador.");
      setManualUrl(url);
      if (input.current) { input.current.focus(); input.current.select(); }
    }
  }
  return <div className={guide.shareSection}>
    <button type="button" onClick={copyLink}><Link2 size={17} aria-hidden="true" />Copiar enlace de esta sección</button>
    {manualUrl ? <label>Enlace para otro navegador<input ref={input} type="text" inputMode="url" readOnly value={manualUrl}
      aria-describedby={id} onFocus={event => event.currentTarget.select()} /></label> : null}
    <span id={id} role="status">{feedback}</span>
  </div>;
}
