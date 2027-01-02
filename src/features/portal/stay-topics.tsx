"use client";
import { useRef, useState } from "react";
import { readStayGuide } from "./stay-guide-action";

const topics = [
  ["air","❄️ Aire","Aire acondicionado","Confirmar modelo y último servicio antes de programar mantenimiento."],
  ["bath","🚿 Baño","Baño privado · ducha caliente · jabón, champú y acondicionador","Revisar presión, desagüe y reposición al preparar la habitación."],
  ["curtains","🪟 Cortinas","Tipo y presencia por confirmar","Verificar oscuridad, medidas y estado con una foto de la ventana."],
  ["fridge","🧊 Mini refri","Mini refrigerador","Comprobar enfriamiento y cierre. No asumir marca o capacidad."]
] as const;
type Guide = Awaited<ReturnType<typeof readStayGuide>>;

export function StayTopics({room}:{room:string}) {
  const [index,select] = useState<number|null>(null);
  const [visits,count] = useState<Record<string,number>>({});
  const [guides,save] = useState<Record<string,Guide>>({});
  const [assist,allow] = useState(false);
  const [pending,setPending] = useState(false);
  const lock = useRef(false);
  const current = index === null ? null : topics[index];
  const guide = current ? guides[current[0]] : undefined;
  async function refresh(key:string) {
    if(lock.current) return;
    lock.current=true;
    setPending(true);
    try {
      const result = await readStayGuide(key);
      save(old=>({...old,[key]:result}));
    } catch { save(old=>({...old,[key]:null})); }
    finally { lock.current=false; setPending(false); }
  }
  return <section aria-label={"Explorar "+room}>
    <p>Explorar · los temas pueden estar pendientes de confirmar.</p>
    <label><input type="checkbox" checked={assist} onChange={e=>allow(e.target.checked)} /> Consultar la guía al abrir un tema sin detalle</label>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(110px,1fr))",gap:8}}>
      {topics.map(([id,label],i)=><button key={id} type="button" style={{minHeight:44,border:"1px solid currentColor",borderRadius:12}}
        disabled={pending} aria-pressed={index===i} onClick={()=>{
          if(i===index)return;
          select(i);
          if(assist && (room!=="DC-ROOM-0" || id==="curtains") && guides[id]===undefined) void refresh(id);
          count(old=>({...old,[id]:(old[id]||0)+1}));
        }}>{label}</button>)}
    </div>
    {current && <article aria-live="polite">
      <h4>{room} · {current[1]}</h4>
      <p>{room==="DC-ROOM-0" ? current[2]+" · Referencia del 27/12/2026" : "Sin dato específico en esta vista."}</p>
      <p>Recomendación · {current[3]}</p>
      {(visits[current[0]]??0)>1 && <p>Consulta repetida en esta vista. Conviene documentar el detalle con evidencia.</p>}
      {guide ? <p>Guía general · <a href={guide.href}>{guide.title}</a> · {guide.verified?"Verificada":"En revisión"} · {guide.date??"Sin fecha"} · Comprobar vigencia. No acredita el equipo de la habitación.</p> :
       guide===null ? <p>Guía no disponible. La ficha conserva su información inicial.</p> : null}
      <button type="button" disabled={pending} onClick={()=>refresh(current[0])}>{pending?"Consultando…":"Actualizar ficha · consultar guía interna"}</button>{" · "}
      <button type="button" onClick={()=>select(null)}>Volver a habitación</button>
    </article>}
  </section>;
}
