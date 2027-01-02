import { StayTopics } from "./stay-topics";
import hotel from "./hotel-operations.module.css";

// Stable public routes and canonical record keys. Commercial terms stay in the hotel sources.
const villas = [
  { name: "Dreamcatcher Villa", key: "DC-VILLA-DCV", code: "DC", slug: "villa-dcv", rooms: [1, 2, 3, 4, 5, 6] },
  { name: "Villa Makaiza", key: "DC-VILLA-MKZ", code: "MK", slug: "villa-makaiza", rooms: [7, 8, 9, 10, 11] },
  { name: "Villa Toro", key: "DC-VILLA-VT", code: "TO", slug: "villa-vt", rooms: [21, 22, 23, 24, 25, 26, 27, 28] },
] as const;

const hotelWeb = "https://dreamcatcherhotel.com";
const studio = "https://supabase.com/dashboard/project/abtyrbqlqbsastmridzp/editor";

function StaySources({ name, slug, recordKey, reviewKey, kind }: {
  name: string; slug: string; recordKey: string; reviewKey: string; kind: "room" | "villa";
}) {
  const table = kind === "room" ? "21525" : "21483";
  const filter = encodeURIComponent(`${kind}_key:eq:${recordKey}`);
  return <li data-stay-key={recordKey}><details className={hotel.coverage}><summary>{name} · {recordKey}</summary>
    <a href="#hotel-estancias">↑ Estancias</a>{" · "}
    {kind==="room" && slug!=="room-0" && <a href={"#villa-"+villas.find(v=>v.rooms.some(n=>slug===`room-${n}`))?.code}>Villa asociada</a>}
    {kind==="room" && <StayTopics room={recordKey} />}
    <strong>{name}</strong>{" · "}
    <a className={hotel.manualLink} href={`${hotelWeb}/es/stays/${slug}`} aria-label={`${name}, ficha en español`}>ES</a>{" · "}
    <a className={hotel.manualLink} href={`${hotelWeb}/en/stays/${slug}`} aria-label={`${name}, ficha en inglés`}>EN</a>{" · "}
    <a className={hotel.manualLink} href={`${studio}/${table}?schema=core&filter=${filter}`} aria-label={`${name}, registro de origen`}>Registro de origen</a>{" · "}
    <a className={hotel.manualLink} href={`${studio}/22019?schema=core&filter=${encodeURIComponent(`entity_key:eq:${reviewKey}`)}`} aria-label={`${name}, estado de revisión`}>Revisión editorial</a>
  </details></li>;
}

export function HotelStaySources({ matches, stale }: { matches?: number; stale?: number | null } = {}) {
  return <details id="hotel-estancias" className={hotel.coverage}>
    <summary>Revisar las 23 fichas de alojamiento</summary>
    <p>Compara las fichas en español e inglés con los registros de Supabase. Cada villa muestra las unidades que incluye. La ocupación se cuenta una sola vez.</p>
    <details className={hotel.coverage}>
      <summary>Alojamiento independiente</summary>
      <ul><StaySources name="Loft 0" slug="room-0" recordKey="DC-ROOM-0" reviewKey="0" kind="room" /></ul>
      <article id="DC-ROOM-0">
        <h3>Loft 0 · 3 personas · Queen + individual</h3>
        <img alt="Loft 0 con escalera" style={{width:"100%",height:"auto",objectFit:"contain"}} loading="eager" src="https://dreamcatcherhotel.com/assets/rooms-master-clean/0/01-final-web-v2-room-00-01-room-0-bedroom-loft-stairs.jpg.jpg" />
        <p>El Loft 0 se reserva por separado.</p>
        <details><summary>Amenidades</summary>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(105px,1fr))",gap:8}}>
            {["❄ A/C","🛏 Queen + individual","📶 WiFi","🚿 Baño privado","🔑 Acceso digital","☀ Balcón a la calle","🧊 Mini refri","🔒 Caja fuerte"].map(label=><span key={label}>{label}</span>)}
          </div>
        </details>
        <details><summary>Recepción · recomendación</summary>Si el huésped busca tranquilidad, explica la orientación del balcón y consulta alternativas para los lunes.</details>
        <details><summary>Operación · señales de la consulta</summary>
          <p>{matches==null ? "Sin lectura de tareas." : matches ? matches+" posibles menciones del loft en la muestra. Verifica cada tarea antes de intervenir." : "Sin menciones en la muestra. Confirma limpieza e inspección."}</p>
          <p>{stale==null ? "Vigencia de fuentes sin confirmar. Verifica en Kross." : stale ? "Hay fuentes caducadas. Comprueba fechas en Kross." : "Confirma disponibilidad en Kross."}</p>
        </details>
        <details><summary>Mejorar la ficha</summary>Contrasta el equipo audiovisual y la superficie con el inventario antes de publicarlos.</details>
      </article>
    </details>
    {villas.map(villa => <details key={villa.key} id={"villa-"+villa.code} className={hotel.coverage}>
      <summary>{villa.name}</summary>
      {villa.key === "DC-VILLA-DCV" && <p>Dreamcatcher Villa incluye las unidades 1 a 6 y la Mini Room.</p>}
      <ul>
        <StaySources name={villa.name} slug={villa.slug} recordKey={villa.key} reviewKey={villa.code} kind="villa" />
        {villa.rooms.map(number => <StaySources key={number} name={`Unidad #${number}`} slug={`room-${number}`} recordKey={`DC-ROOM-${number}`} reviewKey={String(number)} kind="room" />)}
      </ul>
      {villa.key === "DC-VILLA-MKZ" && <>
        <p>Para Villa Makaiza, recepción confirma las fechas, la distribución del grupo, la exclusividad, los servicios y las condiciones de la propuesta.</p>
        <a className={hotel.manualLink} href={`${hotelWeb}/es/groups-retreats-weddings#group-request?villa=villa-makaiza`}>Planificar una consulta en español</a>{" · "}
        <a className={hotel.manualLink} href={`${hotelWeb}/en/groups-retreats-weddings#group-request?villa=villa-makaiza`}>Planificar una consulta en inglés</a>
      </>}
    </details>)}
    <p>Kross confirma disponibilidad y condiciones de la reserva directa al seleccionar fechas. El expediente de actualización reúne las revisiones pendientes y sus fuentes. Supabase requiere acceso propio.</p>
    <a className={hotel.manualLink} href="https://github.com/Dramcatcherst/Toro-OS/blob/main/docs/product/TORO_BRAIN_GENERAL_PLAN.md#revisión-por-alojamiento-y-planificación-de-villa-makaiza">Revisión por alojamiento en el Plan General</a>
  </details>;
}
