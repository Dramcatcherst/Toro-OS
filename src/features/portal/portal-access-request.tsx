"use client";

import { useId, useState } from "react";
import { copyPortalDraft } from "./portal-response-tools";
import type { PortalTabPath } from "./portal-tabs";
import guide from "./portal-access-guide.module.css";

const reasons = {
  start: { label: "Solicitar acceso", text: "Necesito acceso individual a [servicio] para [tarea] en [organización]. El permiso mínimo requerido es [lectura u operación] hasta [fecha o revisión]." },
  change: { label: "Cambiar permisos", text: "Mi función cambió. En [servicio] necesito [permiso] para [tarea]. Revisa el permiso anterior y confirma cuál queda vigente desde [fecha]." },
  recover: { label: "Recuperar mi cuenta", text: "Necesito recuperar mi cuenta de trabajo de [servicio]. Ayúdame a confirmar el usuario y la organización correctos e indícame el procedimiento oficial de recuperación por el canal verificado." },
  leave: { label: "Retirar un acceso", text: "Mi turno temporal o función en [servicio] terminó el [fecha]. Solicito retirar el acceso que correspondía a [tarea] y confirmar la baja en el servicio." },
} as const;
type Reason = keyof typeof reasons;
type Service = "TORO" | "Kross" | "[herramienta de trabajo]";

export function PortalAccessRequest({ hasPlanner, sectionPath }: { hasPlanner: boolean; sectionPath: PortalTabPath }) {
  const id = useId();
  const [reason, setReason] = useState<Reason>("start");
  const [service, setService] = useState<Service>("TORO");
  const [feedback, setFeedback] = useState("");
  const [cleanLink, setCleanLink] = useState("");
  const selected = service === "Kross" && !hasPlanner ? "TORO" : service;
  const draft = reasons[reason].text.replace("[servicio]", selected);
  return <div className={guide.request}>
    <div className={guide.choices}>
      <div><label htmlFor={id + "-reason"}>Qué necesitas</label><select id={id + "-reason"} value={reason} onChange={e => { setReason(e.target.value as Reason); setFeedback(""); }}>
        {Object.entries(reasons).map(([value, option]) => <option key={value} value={value}>{option.label}</option>)}
      </select></div>
      <div><label htmlFor={id + "-service"}>Herramienta</label><select id={id + "-service"} value={selected} onChange={e => { setService(e.target.value as Service); setFeedback(""); }}>
        <option>TORO</option>{hasPlanner ? <option>Kross</option> : null}<option value="[herramienta de trabajo]">Otra herramienta</option>
      </select></div>
    </div>
    <label htmlFor={id + "-draft"}>Borrador para tu responsable</label>
    <textarea readOnly id={id + "-draft"} value={draft} rows={3} />
    <div className={guide.actions}><button type="button" onClick={async () => setFeedback(await copyPortalDraft(draft))}>Copiar borrador</button>
      <button type="button" onClick={async () => {
        const url = new URL(sectionPath, window.location.origin).href;
        setCleanLink(url);
        setFeedback(await copyPortalDraft(url));
      }}>Copiar enlace para abrir en otro navegador</button>
    </div>
    {cleanLink ? <a href={cleanLink}>{cleanLink}</a> : null}
    {feedback ? <p role="status">{feedback}</p> : null}
  </div>;
}
