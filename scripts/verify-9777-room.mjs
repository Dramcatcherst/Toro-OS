// Ensayo local. Inyectar únicamente las funciones puras de respuesta y comprobante.
// No pasar credenciales, historiales, mensajes ni destinatarios reales.
import { createHash } from "node:crypto";

const digest = value => createHash("sha256").update(value).digest("hex");
function check(condition, reason) {
  if (!condition) throw new Error(reason);
}

export async function verifyRoom({ room, lookup, directResponse, directSubmissionReceipt }) {
  check(Number.isInteger(room) && room > 0 && room <= 999, "habitacion");
  const text = `¿Cuál es la capacidad de la habitación ${room}?`;
  const hash = digest(JSON.stringify(["piloto-aislado", text]));
  const query = { tipo: "rooms", filtro: String(room), fecha: "", pagina: 1 };
  let calls = 0;
  let reads = 0;
  let source;
  let projected;
  const request = async (_, options) => {
    const { tools, input } = JSON.parse(options.body);
    check(++calls <= 2 && tools?.length === 1, "turno");
    const kinds = tools[0].parameters.properties.consultas.items.properties.tipo.enum;
    check(kinds.includes("rooms") && kinds.every(k => ["arrive", "stay", "depart", "rooms", "meal",
      "fit", "find", "reservation", "fichas", "conocimiento"].includes(k)), "alcance");
    const last = input.at(-1);
    let output;
    if (calls === 1) {
      check(last.role === "user" && last.content === text, "entrada");
      output = { type: "function_call", call_id: "fixture", name: tools[0].name,
        arguments: JSON.stringify({ consultas: [query] }) };
    } else {
      check(last.type === "function_call_output" && last.call_id === "fixture", "llamada");
      const results = JSON.parse(last.output);
      check(results.length === 1 && results[0].resultado === projected, "resultado");
      const fact = JSON.parse(results[0].resultado);
      output = { type: "message", role: "assistant", status: "completed",
        content: [{ type: "output_text", text: `Capacidad: ${fact.capacidad}. Revisión: ${fact.revision}.` }] };
    }
    return { ok: true, json: async () => ({ status: "completed", output: [output] }) };
  };
  const readHotel = async ({ consultas }) => {
    const q = consultas[0];
    check(++reads === 1 && consultas.length === 1 &&
      Object.entries(query).every(([key, value]) => q[key] === value), "consulta");
    const rows = await lookup(room);
    check(rows.length === 1, "fuente");
    source = rows[0];
    check(source.estado === "encontrada" && source.tipo === "habitacion" &&
      source.identidad === "DC-ROOM-" + room && source.ficha === source.identidad, "ficha");
    check(Number.isSafeInteger(source.capacidad) && source.capacidad > 0 &&
      String(source.capacidad) === source.capacidad_ficha, "capacidad");
    check(/^\d{4}-\d{2}-\d{2}$/.test(source.revision) && source.revision === source.revision_ficha &&
      Date.parse(source.revision) <= Date.parse(source.corte), "revision");
    projected = JSON.stringify({ capacidad: source.capacidad_ficha, revision: source.revision_ficha });
    return { state: "reserved", resultados: [{ consulta: q, resultado: projected }] };
  };
  const answer = await directResponse({ key: "synthetic-key", hash, text, history: [], owner: false,
    staffName: "Prueba", staffRead: true, staffFull: false, staffScope: "reception", request, readHotel });
  check(calls === 2 && reads === 1 && source && projected &&
    answer === `Capacidad: ${source.capacidad}. Revisión: ${source.revision}.`, "respuesta");
  const wamid = "wamid." + digest(answer);
  const receipt = await directSubmissionReceipt({ hash }, { wamid });
  check(receipt?.event_kind === "outbound_status" && receipt.event_status === "ACCEPTED" &&
    receipt.event_detail === "DIRECT_SUBMISSION" && receipt.message_hash === digest(wamid) &&
    receipt.event_hash === digest(JSON.stringify(["direct-submission-v1", hash, digest(wamid)])), "recibo");
  return { entorno: "aislado", alcanceSimulado: "reception", fuente: "core.rooms",
    proyeccion: "publico", corte: source.corte, revision: source.revision, recibo: "sintético" };
}
