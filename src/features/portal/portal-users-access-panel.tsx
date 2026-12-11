"use client";

import { useEffect, useId, useRef, useState } from "react";
import { formatAttentionCut } from "@/features/attention/owner-attention-presentation";
import type { UsersAccessView } from "@/features/identity/users-access";
import styles from "./portal-users-access.module.css";

type ReadyView = Extract<UsersAccessView, { state: "ready" }>;
type Entry = ReadyView["data"]["entries"][number];
const readHref = "/portal?view=modules&usersAccess=1";
const pageSize = 10;

const roleLabels: Record<Entry["role_codes"][number], string> = {
  ADMIN: "Administrador", RRHH: "Recursos humanos", GERENCIA: "Gerencia",
  JEFE_DEPARTAMENTO: "Jefatura de departamento", CONTABILIDAD: "Contabilidad",
  AUDITOR: "Auditoría", EMPLEADO: "Colaborador",
};
const membershipLabels: Record<Entry["membership_status"], string> = {
  active: "Activa", invited: "Invitada", suspended: "Suspendida", offboarded: "Finalizada",
  missing: "Sin membresía", ambiguous: "Membresía por revisar", unknown: "Estado por verificar",
};
const employeeLabels: Record<Entry["employee_link"], string> = {
  linked: "Vínculo laboral comprobado", unlinked: "Sin vínculo laboral comprobado", ambiguous: "Vínculo laboral por revisar",
};

export type UsersAccessFilters = {
  search?: string;
  membershipStatus?: string;
  roleCode?: string;
  page?: number;
};

function normalized(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es").trim();
}

/** Search the whole authorized lot before pagination; preserve the source array. */
export function selectUsersAccessPage(entries: readonly Entry[], filters: UsersAccessFilters = {}): {
  entries: Entry[]; matched: number; page: number; totalPages: number;
} {
  const query = normalized(filters.search ?? "");
  const matches = entries.filter(entry =>
    (!query || normalized(entry.display_name ?? "").includes(query)) &&
    (!filters.membershipStatus || entry.membership_status === filters.membershipStatus) &&
    (!filters.roleCode || entry.role_codes.some(role => role === filters.roleCode)),
  );
  const totalPages = Math.max(1, Math.ceil(matches.length / pageSize));
  const requested = typeof filters.page === "number" && Number.isSafeInteger(filters.page) && filters.page > 0 ? filters.page : 1;
  const page = Math.min(requested, totalPages);
  return { entries: matches.slice((page - 1) * pageSize, page * pageSize), matched: matches.length, page, totalPages };
}

function accountName(entry: Entry, actorId: string) {
  return entry.display_name?.trim() || (entry.user_id === actorId ? "Tu cuenta" : "Cuenta sin nombre registrado");
}

function MembershipFacts({ entry, detail = false }: { entry: Entry; detail?: boolean }) {
  return <dl className={styles.facts}>
    <div><dt>Roles asignados</dt><dd>{entry.role_codes.length ? entry.role_codes.map(role => roleLabels[role]).join(" · ") : "Sin roles activos registrados"}</dd></div>
    <div><dt>Membresía registrada</dt><dd>{membershipLabels[entry.membership_status]}</dd></div>
    <div><dt>Vigencia de membresía</dt><dd>{entry.membership_current ? "Vigente en la consulta" : "No vigente"}</dd></div>
    {detail ? <div><dt>Relación laboral</dt><dd>{employeeLabels[entry.employee_link]}</dd></div> : null}
  </dl>;
}

function ReadyUsersAccessPanel({ data, headingId }: { data: ReadyView["data"]; headingId: string }) {
  const [search, setSearch] = useState("");
  const [membershipStatus, setMembershipStatus] = useState("");
  const [roleCode, setRoleCode] = useState("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const rowButtons = useRef(new Map<string, HTMLButtonElement>());
  const detailHeading = useRef<HTMLHeadingElement>(null);
  const returnFocus = useRef<string | null>(null);
  const id = useId();
  const selected = data.entries.find(entry => entry.user_id === selectedId) ?? null;
  const result = selectUsersAccessPage(data.entries, { search, membershipStatus, roleCode, page });
  useEffect(() => {
    if (selectedId) detailHeading.current?.focus();
    else if (returnFocus.current) {
      rowButtons.current.get(returnFocus.current)?.focus();
      returnFocus.current = null;
    }
  }, [selectedId]);
  return <section className={styles.panel} aria-labelledby={headingId}>
    <header className={styles.heading}><h3 id={headingId}>Usuarios y accesos</h3>
      <span className={styles.coverage}>{data.entries.length} {data.entries.length === 1 ? "cuenta" : "cuentas"} en esta consulta</span></header>
    <p className={styles.note}>Esta consulta muestra membresías y roles asignados; no confirma el ingreso ni el estado global de la cuenta.</p>
    <p className={styles.source}>Consulta: <time dateTime={data.retrieved_at}>{formatAttentionCut(data.retrieved_at)}</time>.
      {data.has_more ? <span> Hay más cuentas fuera de este lote.</span> : null}</p>
    {selected ? <section className={styles.detail} aria-labelledby={`${id}-detail`} onKeyDown={event => {
      if (event.key === "Escape") { event.preventDefault(); setSelectedId(null); }
    }}>
      <button type="button" className={styles.action} onClick={() => setSelectedId(null)}>← Volver a la lista</button>
      <h4 id={`${id}-detail`} ref={detailHeading} tabIndex={-1}>{accountName(selected, data.actor_id)}</h4>
      <MembershipFacts entry={selected} detail />
      {!selected.membership_current ? <p className={styles.note}>Los roles asignados no acreditan una membresía vigente.</p> : null}
      <p className={styles.note}>El vínculo laboral, la membresía y la cuenta son registros distintos. Esta ficha no cambia permisos.</p>
    </section> : <>
      <div className={styles.filters} role="search" aria-label="Buscar usuarios en el lote consultado">
        <label htmlFor={`${id}-search`}>Buscar por nombre<input id={`${id}-search`} type="search" autoComplete="off" maxLength={120}
          value={search} onChange={event => { setSearch(event.target.value); setPage(1); }} placeholder="Nombre registrado" /></label>
        <label htmlFor={`${id}-membership`}>Membresía<select id={`${id}-membership`} value={membershipStatus}
          onChange={event => { setMembershipStatus(event.target.value); setPage(1); }}>
          <option value="">Todos los estados</option>{Object.entries(membershipLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label htmlFor={`${id}-role`}>Rol asignado<select id={`${id}-role`} value={roleCode}
          onChange={event => { setRoleCode(event.target.value); setPage(1); }}>
          <option value="">Todos los roles</option>{Object.entries(roleLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <button type="button" className={styles.action} disabled={!search && !membershipStatus && !roleCode}
          onClick={() => { setSearch(""); setMembershipStatus(""); setRoleCode(""); setPage(1); }}>Limpiar filtros</button>
      </div>
      <p className={styles.results} role="status" aria-live="polite" aria-atomic="true">
        {result.matched} {result.matched === 1 ? "coincidencia" : "coincidencias"} en el lote consultado
        {result.matched ? ` · mostrando ${(result.page - 1) * pageSize + 1}–${Math.min(result.page * pageSize, result.matched)}` : ""}.</p>
      {!result.entries.length ? <p className={styles.note}>No hay coincidencias con estos filtros en el lote consultado.</p> : <ul className={styles.list}>
        {result.entries.map(entry => <li key={entry.user_id} className={styles.row}>
          <h4><button type="button" className={styles.openDetail} aria-label={`Ver ficha de ${accountName(entry, data.actor_id)}`}
            ref={button => { if (button) rowButtons.current.set(entry.user_id, button); else rowButtons.current.delete(entry.user_id); }}
            onClick={() => { returnFocus.current = entry.user_id; setSelectedId(entry.user_id); }}>
            <span>{accountName(entry, data.actor_id)}</span><span className={styles.openLabel}>Ver ficha →</span></button></h4>
          <MembershipFacts entry={entry} />
        </li>)}
      </ul>}
      {result.totalPages > 1 ? <nav className={styles.pagination} aria-label="Páginas de usuarios">
        <button type="button" className={styles.action} disabled={result.page === 1} onClick={() => setPage(result.page - 1)}>Página anterior</button>
        <span>Página {result.page} de {result.totalPages}</span>
        <button type="button" className={styles.action} disabled={result.page === result.totalPages} onClick={() => setPage(result.page + 1)}>Siguiente página</button>
      </nav> : null}
    </>}
    <a className={styles.action} href={readHref}>Consultar de nuevo</a>
  </section>;
}

/** Receives only the authorized server projection, never a browser-side grant. */
export function PortalUsersAccessPanel({ view }: { view: UsersAccessView | null }) {
  const headingId = useId();
  if (!view) return <section className={styles.panel} aria-labelledby={headingId}>
    <h3 id={headingId}>Usuarios y accesos</h3>
    <p className={styles.note}>Consulta cuentas, membresías y roles de la organización seleccionada.</p>
    <a className={styles.action} href={readHref}>Abrir usuarios y accesos</a>
  </section>;
  if (view.state === "denied") return <section className={styles.panel} aria-labelledby={headingId}>
    <h3 id={headingId}>Usuarios y accesos</h3>
    <p className={styles.note} role="status">Tu cuenta no tiene permiso para consultar estos accesos.</p>
  </section>;
  // An unfiltered ADMIN read includes at least one account; empty is unverified.
  if (view.state !== "ready" || !view.data.entries.length || view.data.entries.length > view.data.limit) return <section className={styles.panel} aria-labelledby={headingId}>
    <h3 id={headingId}>Usuarios y accesos</h3>
    <p className={styles.note} role="status">No pudimos cargar los accesos ahora.</p>
    <a className={styles.action} href={readHref}>Volver a consultar</a>
  </section>;
  return <ReadyUsersAccessPanel key={`${view.data.actor_id}:${view.data.org_id}:${view.data.retrieved_at}`} data={view.data} headingId={headingId} />;
}
