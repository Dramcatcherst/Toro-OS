import React,{type ReactNode} from "react";
import {Menu,House,CalendarDays,ListChecks,Clock3,LayoutGrid,Search} from "lucide-react";
import {V18_ROUTES as r} from "@/features/auth/portal-paths";
import {PrivateViewGuard} from "@/features/auth/private-view-guard";
import {PortalSignOut} from "@/features/auth/portal-sign-out";
import styles from "./start.module.css";
export type V18Section=keyof typeof r;
export function V18Shell({current,title,children,subtitle}:{current:V18Section;title:string;children:ReactNode;subtitle?:string}){
 return <main className={styles.scene} data-screen={current}>
  <header>
    <details><summary aria-label="Menú"><Menu/></summary><div>
     <a href={r.home}>Hoy</a><a href={r.projects}>Trabajo</a><a href={r.booking}>Reservas</a><a href={r.schedule}>Mi horario</a><a href={r.tools}>Herramientas</a><PortalSignOut/>
    </div></details>
    <a className={styles.brand} href={r.home}><svg width="40" height="32" viewBox="0 0 64 48" aria-hidden="true">
      <defs><linearGradient id="oro" x2="0" y2="1"><stop stopColor="#fff2a5"/><stop offset=".54" stopColor="#ffd064"/><stop offset="1" stopColor="#db8c22"/></linearGradient></defs>
      <path fill="url(#oro)" d="M14 12Q9 12 7 6Q6 11 9 14L5 20L2 22L4 27L10 26L14 30L21 32L20 38L17 43H23L27 32L32 30L42 31L46 37L44 43H50L51 36L48 28L52 22L54 31L57 36L56 43H61L60 34L57 24Q59 11 49 12L34 11Q28 6 21 11L18 13L20 6Q16 7 14 12M54 14Q62 10 62 23L63 30L60 28Q61 17 54 14"/>
      <circle cx="10" cy="19" r="1.3" fill="#071636"/>
    </svg>TORO</a>
    <a aria-label="Buscar en TORO" href={r.projects+"?seccion=consulta#v18-tareas"}><Search/></a>
    <svg className={styles.wave} viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden="true"><path d="M-5 15 C72 -8 121 29 216 10 S325 19 405 4" stroke="#ffd276" strokeWidth="2.4" fill="none"/></svg>
  </header>
  <div className={styles.heading}><h1><CalendarDays size={22}/>{title}</h1><span>{subtitle}</span></div>
  <PrivateViewGuard><div className={styles.body}>{children}</div></PrivateViewGuard>
  <nav aria-label="Principal">{([[r.home,"Hoy",House],[r.projects,"Trabajo",ListChecks],[r.booking,"Reservas",CalendarDays],[r.schedule,"Horario",Clock3],[r.tools,"Más",LayoutGrid]] as const).map(([url,name,Icon])=><a key={url} href={url} aria-current={url===r[current]?"page":undefined}><Icon size={22}/>{name}</a>)}</nav>
 </main>;
}
