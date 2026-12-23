export const RESPONSE_TEMPLATE_LIMIT = 20;
export const RESPONSE_NAME_LIMIT = 80;
export const RESPONSE_TEXT_LIMIT = 5000;

const initialTemplates = [
  { name: "Nueva consulta", text: "¡Hola! Gracias por escribir a Dreamcatcher 😊 Para ayudarte con una cotización, cuéntanos las fechas de entrada y salida, cuántos adultos y niños viajan y cuántas habitaciones necesitan." },
  { name: "Preparar llegada", text: "¡Hola! Estamos preparando tu llegada a Dreamcatcher 😊 ¿Nos confirmas a qué hora calculas llegar? Revisaremos los detalles de tu reserva y te compartiremos la información para tu check-in." },
  { name: "Solicitud recibida", text: "Gracias por avisarnos. Ya recibimos tu solicitud y vamos a revisarla con el equipo. Te confirmaremos en cuanto tengamos una respuesta." },
  { name: "Después de la estancia", text: "¡Gracias por visitarnos! Esperamos que hayan disfrutado Santa Teresa. Nos encantará conocer cómo estuvo su experiencia y qué podemos mejorar. Un abrazo del equipo Dreamcatcher 🌴" },
  { name: "Seguimiento de cotización", text: "¡Hola! Queríamos saber si pudiste revisar nuestra propuesta. Si tus fechas o el número de huéspedes cambiaron, podemos revisar nuevas opciones. La tarifa y disponibilidad se reconfirman antes de reservar." },
  { name: "Verificación de pago", text: "¡Hola! Para revisar el pago de tu reserva, ¿nos compartes la fecha, el importe, la moneda y la referencia de la transacción? Te confirmaremos cuando el equipo haya verificado el ingreso. No compartas datos de tarjetas ni claves." },
] as const;

export type ResponseTemplate = { id: string; name: string; text: string };
export type ResponseDraftState = {
  templates: ResponseTemplate[];
  selectedId: string;
  nextId: number;
  deleted: { template: ResponseTemplate; index: number } | null;
};
export type ResponseDraftAction =
  | { type: "select"; id: string }
  | { type: "edit"; field: "name" | "text"; value: string }
  | { type: "new" | "delete" | "undo-delete" | "discard-recovery" };

export function createResponseDraftState(): ResponseDraftState {
  return {
    templates: initialTemplates.map((template, index) => ({ ...template, id: `response-${index + 1}` })),
    selectedId: "response-1", nextId: initialTemplates.length + 1, deleted: null,
  };
}

export function responseDraftReducer(state: ResponseDraftState, action: ResponseDraftAction): ResponseDraftState {
  if (action.type === "select") {
    return state.templates.some(template => template.id === action.id) && state.selectedId !== action.id
      ? { ...state, selectedId: action.id } : state;
  }
  if (action.type === "edit") {
    const value = action.value.slice(0, action.field === "name" ? RESPONSE_NAME_LIMIT : RESPONSE_TEXT_LIMIT);
    const current = state.templates.find(template => template.id === state.selectedId);
    if (!current || current[action.field] === value) return state;
    return { ...state, templates: state.templates.map(template => template.id === state.selectedId
      ? { ...template, [action.field]: value } : template) };
  }
  if (action.type === "new") {
    // Reserve the recoverable item's slot: restoring never replaces later work.
    if (responseDraftAtCapacity(state)) return state;
    const template = { id: `response-${state.nextId}`, name: "Nueva respuesta", text: "" };
    return { ...state, templates: [...state.templates, template], selectedId: template.id, nextId: state.nextId + 1 };
  }
  if (action.type === "delete") {
    if (state.templates.length <= 1) return state;
    const index = state.templates.findIndex(template => template.id === state.selectedId);
    if (index < 0) return state;
    const template = state.templates[index];
    const templates = state.templates.filter(item => item.id !== template.id);
    return { ...state, templates, selectedId: templates[Math.min(index, templates.length - 1)].id,
      deleted: { template: { ...template }, index } };
  }
  if (action.type === "undo-delete") {
    if (!state.deleted || state.templates.length >= RESPONSE_TEMPLATE_LIMIT ||
      state.templates.some(template => template.id === state.deleted!.template.id)) return state;
    const { template, index } = state.deleted;
    const templates = [...state.templates];
    templates.splice(Math.min(index, templates.length), 0, { ...template });
    return { ...state, templates, selectedId: template.id, deleted: null };
  }
  if (action.type === "discard-recovery") return state.deleted ? { ...state, deleted: null } : state;
  return state;
}

export function responseDraftAtCapacity(state: ResponseDraftState) {
  return state.templates.length + (state.deleted ? 1 : 0) >= RESPONSE_TEMPLATE_LIMIT;
}
