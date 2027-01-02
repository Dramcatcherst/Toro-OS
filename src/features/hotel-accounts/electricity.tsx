import { Display } from "./electricity-controls";
import type { Electricity, EnergyView } from "./electricity-server";
import { Zap } from "lucide-react";
import styles from "./electricity.module.css";

const href = "/portal?view=money&informes=electricidad#electricidad";
const fmt = new Intl.NumberFormat("es-CR", { maximumFractionDigits: 2 });
const num = (x: number) => fmt.format(x);
const crc = (x: number) => "₡" + num(x);
const month = (d: string, en = false) =>
  (en
    ? "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")
    : [
        "Ene",
        "Feb",
        "Mar",
        "Abr",
        "May",
        "Jun",
        "Jul",
        "Ago",
        "Sep",
        "Oct",
        "Nov",
        "Dic",
      ])[Number(d.slice(5)) - 1] +
  " " +
  d.slice(0, 4);
const years = ["2026", "2025", "2024", "2023", "2022", "2021"];
type Service = Electricity["services"][number];
function summary(rows: Service["rows"]) {
  return rows.reduce((a, [, k, c]) => ({ k: a.k + k, c: a.c + c }), {
    k: 0,
    c: 0,
  });
}
function missingCount(s: Service) {
  const start = s.rows.map((r) => r[0]).sort()[0];
  return (
    (2026 - Number(start.slice(0, 4))) * 12 +
    13 -
    Number(start.slice(5)) -
    s.rows.length
  );
}
function History({ s, en }: { s: Service; en: boolean }) {
  const current = s.rows.find((r) => r[0] === "2026-12")!;
  const start = s.rows.map((r) => r[0]).sort()[0];
  const missing = missingCount(s);
  return (
    <details id={"nise-" + s.n} className={styles.service}>
      <summary>
        <span>
          {s.area} ·{" "}
          {en
            ? s.usage
                .replace("General sin aires", "General, excluding AC")
                .replace("Aires acondicionados", "Air conditioning")
                .replace("Piso por confirmar", "Floor unconfirmed")
                .replace("Toda la propiedad", "Entire property")
            : s.usage}
        </span>
        <strong>
          {crc(current[2])} · {num(current[1])} kWh
        </strong>
        <span>
          NISE {s.n} · {en ? "Meter" : "Medidor"} {s.meter}
        </span>
      </summary>
      <p>
        {en ? "Recorded tariff" : "Tarifa registrada"} · {s.rate}
      </p>
      <p>
        {en ? "December · Energy" : "Diciembre · Energía"} {crc(s.base)}
        {s.demand != null
          ? (en ? " · Demand " : " · Demanda ") + crc(s.demand)
          : ""}{" "}
        {en ? "before tax." : "antes de impuestos."}
      </p>
      <a
        href={"https://mail.google.com/mail/u/0/#search/" + s.bill}
        rel="noopener noreferrer"
        target="_blank"
      >
        {en
          ? "Find December bill in Gmail"
          : "Buscar recibo de diciembre en Gmail"}{" "}
        ↗
      </a>
      <p>
        {s.rows.length} {en ? "readings" : "lecturas"} · {missing}{" "}
        {en ? "missing since" : "pendientes desde"} {month(start, en)}.
      </p>
      {years.map((y) => {
        const rows = s.rows.filter((r) => r[0].startsWith(y));
        const totals = summary(rows);
        if (!rows.length && y < start.slice(0, 4)) return null;
        return (
          <details key={y}>
            <summary>
              {y} · {rows.length}/12{rows.length ? " · " + crc(totals.c) : ""}
            </summary>
            <p>
              {rows.length
                ? num(totals.k) + (en ? " kWh on record" : " kWh documentados")
                : en
                  ? "No verified readings"
                  : "Sin lecturas verificadas"}
            </p>
            {Array.from(
              { length: 12 },
              (_, i) => y + "-" + String(i + 1).padStart(2, "0"),
            ).map((d) => {
              const r = rows.find((a) => a[0] === d);
              return (
                <div className={styles.line} key={d}>
                  <span>{month(d, en)}</span>
                  <span>
                    {r ? (
                      <>
                        {num(r[1])} kWh · {crc(r[2])}
                        {r[3] != null && (
                          <small>
                            {en ? "Demand" : "Demanda"} {num(r[3])} kW
                          </small>
                        )}
                      </>
                    ) : d < start ? (
                      en ? (
                        "Before first record"
                      ) : (
                        "Sin cobertura previa"
                      )
                    ) : en ? (
                      "Missing"
                    ) : (
                      "Pendiente"
                    )}
                  </span>
                </div>
              );
            })}
          </details>
        );
      })}
      <a href="#electricidad">
        {en ? "Back to overview" : "Volver al resumen"} ↑
      </a>
    </details>
  );
}
function Analysis({ data, en }: { data: Electricity; en: boolean }) {
  const occupied = data.occupancy
    .flatMap((o) => {
      const rows = data.services.flatMap((s) =>
        s.rows.filter((r) => r[0] === o.d),
      );
      const days = new Date(
        Date.UTC(Number(o.d.slice(0, 4)), Number(o.d.slice(5)), 0),
      ).getUTCDate();
      return o.d < "2026-12" &&
        o.guests > 0 &&
        o.days === days &&
        rows.length === 6
        ? [{ ...o, ...summary(rows) }]
        : [];
    })
    .sort((a, b) => b.d.localeCompare(a.d));
  const current = occupied.filter((o) => o.d >= "2026-02");
  // Calendar-month comparison for the full meter portfolio, never a room charge.
  const validRooms = (o: (typeof occupied)[number]) =>
    Number.isSafeInteger(o.rooms) && o.rooms > 0 && o.rooms <= o.guests;
  const rooms = current.every(validRooms)
    ? current.reduce((v, o) => v + o.rooms, 0)
    : 0;
  const guests = current.reduce((v, o) => v + o.guests, 0);
  const kwh = current.reduce((v, o) => v + o.k, 0);
  const total = current.reduce((v, o) => v + o.c, 0);
  return (
    <section id="consumo">
      <h4>{en ? "Usage and occupancy" : "Consumo y ocupación"}</h4>
      {current.length === 10 && (
        <div className={styles.result}>
          <span>
            {en
              ? "February through November 2026"
              : "Febrero a noviembre de 2026"}
          </span>
          <strong>
            {num(kwh / guests)} kWh · {crc(Math.round(total / guests))}
          </strong>
          {en ? "per guest-night" : "por huésped y noche"}
          {rooms > 0 && (
            <p>
              <strong>
                {num(kwh / rooms)} kWh · {crc(Math.round(total / rooms))}
              </strong>{" "}
              {en ? "per occupied room-night" : "por habitación-noche ocupada"}
              {" · "}{num(rooms)} {en ? "room-nights" : "habitaciones-noche"}
            </p>
          )}
          <p>
            {num(kwh)} kWh · {crc(total)} · {num(guests)}{" "}
            {en ? "guest-nights" : "huéspedes-noche"}.
          </p>
        </div>
      )}
      <details>
        <summary>
          {occupied.length}{" "}
          {en
            ? "comparable months · Kross and ICE"
            : "meses comparables · Kross e ICE"}
        </summary>
        {occupied.map((o) => (
          <div className={styles.line} key={o.d}>
            <span>
              {month(o.d, en)} · {num(o.pct)} %
              <small>
                {num(o.guests)} {en ? "guest-nights" : "huéspedes-noche"} ·{" "}
                {num(o.rooms)} {en ? "room-nights" : "habitaciones-noche"}
              </small>
            </span>
            <span>
              {num(o.k / o.guests)} kWh{" "}
              {en ? "per guest-night" : "por huésped-noche"}
              {validRooms(o) && (
                <small>
                  {num(o.k / o.rooms)} kWh · {crc(Math.round(o.c / o.rooms))}{" "}
                  {en ? "per occupied room-night" : "por habitación-noche ocupada"}
                </small>
              )}
              <small>
                {num(o.k)} kWh · {crc(o.c)}
              </small>
            </span>
          </div>
        ))}
      </details>
      <p>
        {en
          ? "These averages include all six meters and shared spaces. Billing periods can differ from calendar months. December is excluded because Kross includes projected stays."
          : "Los promedios incluyen los seis medidores y las áreas compartidas. Se comparan meses de factura con meses calendario. Revisá el corte de cada medidor antes de atribuir ahorros. Diciembre incluye proyecciones de Kross y se excluye del cruce."}
      </p>
      <a href="#electricidad">{en ? "Back to top" : "Volver al inicio"} ↑</a>
    </section>
  );
}
export function ElectricityPanel({
  view,
  en = false,
}: {
  view: EnergyView | null;
  en?: boolean;
}) {
  if (!view)
    return (
      <a className={styles.entry} href={href}>
        <Zap aria-hidden size={20} />
        Electricidad del hotel →
      </a>
    );
  if (view.state !== "ready")
    return (
      <p id="electricidad" role="status">
        {view.state === "denied"
          ? "Tu cuenta no tiene acceso a este informe privado."
          : "No se pudo verificar la ficha eléctrica. "}
        {view.state === "unavailable" && <a href={href}>Reintentar</a>}
      </p>
    );
  const data = view.data;
  const rows = data.services.flatMap((s) => s.rows);
  const dec = summary(rows.filter((r) => r[0] === "2026-12"));
  const nov = summary(rows.filter((r) => r[0] === "2026-11"));
  const allNov = rows.filter((r) => r[0] === "2026-11").length === 6;
  return (
    <section
      className={styles.sheet}
      id="electricidad"
      aria-labelledby="ice-title"
      lang={en ? "en" : "es"}
    >
      <header>
        <Zap aria-hidden size={30} />
        <h3 id="ice-title">
          {en ? "Hotel electricity" : "Electricidad del hotel"}
        </h3>
        <span>ICE · {en ? "December" : "Diciembre"} 2026</span>
        <b>{crc(dec.c)}</b>
        <strong>
          {num(dec.k)} kWh
          {dec.k > 0
            ? " · " + crc(dec.c / dec.k) + (en ? " per kWh" : " por kWh")
            : ""}
        </strong>
        {allNov && nov.c > 0 && (
          <p>
            {num(Math.abs((dec.c / nov.c - 1) * 100))} %{" "}
            {en
              ? (dec.c < nov.c ? "less" : "more") + " billed than in November"
              : (dec.c < nov.c ? "menos" : "más") +
                " facturado que en noviembre"}
          </p>
        )}
      </header>
      <p>
        {en
          ? "Private snapshot · Dec 31, 2026. Bills shown. Payments pending reconciliation."
          : "Corte privado del 31 dic 2026 · Importes facturados. Pagos sin conciliar."}
      </p>
      <Display en={en} />
      <nav aria-label={en ? "Electricity" : "Ficha eléctrica"}>
        <a href="#medidores">{en ? "Meters" : "Medidores"}</a>
        <a href="#evidencia">{en ? "Sources" : "Fuentes"}</a>
        <a href="#consumo">{en ? "Analysis" : "Análisis"}</a>
      </nav>
      <h4 id="medidores">
        {en ? "Service history" : "Historial por servicio"}
      </h4>
      <p>
        {rows.length}{" "}
        {en
          ? "verified readings from 2021 to 2026. Open a meter for monthly details."
          : "lecturas verificadas de 2021 a 2026. Abrí cada medidor para ver sus meses."}
      </p>
      <details>
        <summary>
          {en ? "Documented totals by year" : "Totales documentados por año"}
        </summary>
        <p>
          {en
            ? "Partial sums only. Months before the first record are excluded from the missing count."
            : "Las sumas son parciales. Los meses previos al primer registro de cada servicio se excluyen de los pendientes."}
        </p>
        {years.map((y) => {
          const lines = rows.filter(([d]) => d.startsWith(y));
          const t = summary(lines);
          return (
            <div key={y} className={styles.line}>
              <span>
                {y}
                <small>
                  {lines.length} {en ? "readings" : "lecturas"}
                </small>
              </span>
              <span>
                {num(t.k)} kWh<small>{crc(t.c)}</small>
              </span>
            </div>
          );
        })}
      </details>
      <div className={styles.services}>
        {data.services.map((s) => (
          <History key={s.n} s={s} en={en} />
        ))}
      </div>
      <h4 id="evidencia">{en ? "Sources and gaps" : "Fuentes y pendientes"}</h4>
      <p>
        Plaza TORO ·{" "}
        {data.services.reduce(
          (total, service) => total + missingCount(service),
          0,
        )}{" "}
        {en
          ? "missing meter readings since the first record for each service. Original bills required."
          : "meses sin lectura verificada desde el primer registro de cada servicio. Se requiere el recibo original para completar cada mes."}
      </p>
      <details>
        <summary>
          {en ? "Hotel records · 2022" : "Tabla del hotel · 2022"}
        </summary>
        <p>
          {en
            ? "Solar panel email dated Jan 29, 2023. Amounts excluded from verified bills."
            : "Correo sobre paneles solares del 29 ene 2023. Estos importes no se suman a los recibos verificados."}
        </p>
        {data.secondary.map(([n, d, c, k]) => (
          <div className={styles.line} key={n + d}>
            <span>
              NISE {n}
              <small>{month(d, en)}</small>
            </span>
            <span>
              {crc(c)}
              <small>
                {k === null
                  ? en
                    ? "Missing reading"
                    : "Sin lectura"
                  : num(k) + (en ? " kWh unconfirmed" : " kWh por verificar")}
              </small>
            </span>
          </div>
        ))}
      </details>
      <details>
        <summary>
          {data.services[5].area} · {data.expenses.length}{" "}
          {en ? "expenses in Alegra" : "egresos en Alegra"}
        </summary>
        <p>
          {en
            ? "Billing period and consumption are unverified. Excluded from monthly totals."
            : "Sin período facturado ni consumo acreditado. No se imputan a meses específicos."}
        </p>
        {data.expenses.map(([code, date, value]) => (
          <div className={styles.line} key={code}>
            <span>
              {code} · {date.split("-").reverse().join("/")}
            </span>
            <span>{crc(value)}</span>
          </div>
        ))}
      </details>
      <Analysis data={data} en={en} />
    </section>
  );
}
