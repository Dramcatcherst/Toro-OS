import { expect, it } from "vitest";
import { createResponseDraftState, responseDraftAtCapacity, responseDraftReducer, type ResponseDraftState } from "./response-draft-state";

const selected = (state: ResponseDraftState) => state.templates.find(item => item.id === state.selectedId)!;
function edit(state: ResponseDraftState, name: string, text: string) {
  return responseDraftReducer(responseDraftReducer(state, { type: "edit", field: "name", value: name }), { type: "edit", field: "text", value: text });
}
function full() {
  let state = createResponseDraftState();
  for (let count = state.templates.length; count < 20; count += 1) state = responseDraftReducer(state, { type: "new" });
  return state;
}

it("retains exact edits to A and B when selecting A again", () => {
  const initial = createResponseDraftState();
  let state = edit(initial, "Nombre A editado", "Mensaje A editado");
  state = responseDraftReducer(state, { type: "select", id: initial.templates[1].id });
  state = edit(state, "Nombre B editado", "Mensaje B editado");
  state = responseDraftReducer(state, { type: "select", id: initial.selectedId });
  expect(selected(state)).toEqual({ id: initial.selectedId, name: "Nombre A editado", text: "Mensaje A editado" });
  expect(state.templates[1]).toMatchObject({ name: "Nombre B editado", text: "Mensaje B editado" });
  expect(initial.templates[0].name).toBe("Nueva consulta");
});

it("creates stable distinct templates without losing A or reusing a deleted identity", () => {
  let state = edit(createResponseDraftState(), "A", "Texto propio A");
  const first = state.selectedId;
  state = responseDraftReducer(state, { type: "new" });
  const created = state.selectedId;
  expect(created).not.toBe(first);
  state = edit(state, "Nueva editada", "Texto nuevo");
  state = responseDraftReducer(state, { type: "select", id: first });
  expect(selected(state).text).toBe("Texto propio A");
  state = responseDraftReducer(state, { type: "select", id: created });
  state = responseDraftReducer(state, { type: "delete" });
  state = responseDraftReducer(state, { type: "new" });
  expect(state.selectedId).not.toBe(created);
  expect(state.templates.find(item => item.id === first)?.text).toBe("Texto propio A");
});

it("restores the exact deleted edited item in its position without overwriting later work", () => {
  let state = edit(createResponseDraftState(), "A personalizada", "Texto exacto A");
  const deleted = { ...selected(state) };
  state = responseDraftReducer(state, { type: "delete" });
  const otherId = state.selectedId;
  state = edit(state, "B nueva edición", "Conservar esta edición B");
  state = responseDraftReducer(state, { type: "new" });
  const createdId = state.selectedId;
  state = edit(state, "Creada después", "Trabajo posterior");
  state = responseDraftReducer(state, { type: "undo-delete" });
  expect(state.templates[0]).toEqual(deleted);
  expect(selected(state)).toEqual(deleted);
  expect(state.templates.find(item => item.id === otherId)?.text).toBe("Conservar esta edición B");
  expect(state.templates.find(item => item.id === createdId)?.text).toBe("Trabajo posterior");
  expect(state.deleted).toBeNull();
});

it("keeps deliberately empty name and text through selection and deletion recovery", () => {
  let state = edit(createResponseDraftState(), "", "");
  const id = state.selectedId;
  state = responseDraftReducer(state, { type: "select", id: state.templates[1].id });
  state = responseDraftReducer(state, { type: "select", id });
  expect(selected(state)).toEqual({ id, name: "", text: "" });
  state = responseDraftReducer(state, { type: "delete" });
  state = responseDraftReducer(state, { type: "undo-delete" });
  expect(selected(state)).toEqual({ id, name: "", text: "" });
});

it("keeps only the latest deletion and preserves the remaining edited items", () => {
  let state = edit(createResponseDraftState(), "Primera", "Eliminada primero");
  const first = state.selectedId;
  state = responseDraftReducer(state, { type: "delete" });
  state = edit(state, "Segunda", "Última eliminada");
  const last = { ...selected(state) };
  state = responseDraftReducer(state, { type: "delete" });
  const remaining = state.selectedId;
  state = edit(state, "Tercera", "No reemplazar");
  state = responseDraftReducer(state, { type: "undo-delete" });
  expect(state.templates.some(item => item.id === first)).toBe(false);
  expect(selected(state)).toEqual(last);
  expect(state.templates.find(item => item.id === remaining)?.text).toBe("No reemplazar");
  expect(responseDraftReducer(state, { type: "undo-delete" })).toBe(state);
});

it("counts nineteen active plus one recoverable as full and restores twenty without replacement", () => {
  let state = full();
  expect(state.templates).toHaveLength(20);
  expect(responseDraftReducer(state, { type: "new" })).toBe(state);
  state = edit(state, "Veinte", "Texto veinte");
  const deleted = { ...selected(state) };
  state = responseDraftReducer(state, { type: "delete" });
  expect(state.templates).toHaveLength(19);
  expect(responseDraftAtCapacity(state)).toBe(true);
  expect(responseDraftReducer(state, { type: "new" })).toBe(state);
  state = responseDraftReducer(state, { type: "undo-delete" });
  expect(state.templates).toHaveLength(20);
  expect(selected(state)).toEqual(deleted);
  expect(new Set(state.templates.map(item => item.id)).size).toBe(20);
});

it("frees only the last recovery explicitly before creating at the twenty-item boundary", () => {
  let state = responseDraftReducer(full(), { type: "delete" });
  const active = state.templates;
  state = responseDraftReducer(state, { type: "discard-recovery" });
  expect(state.templates).toEqual(active);
  expect(state.templates).toHaveLength(19);
  expect(state.deleted).toBeNull();
  state = responseDraftReducer(state, { type: "new" });
  expect(state.templates).toHaveLength(20);
  expect(state.templates.slice(0, 19)).toEqual(active);
  expect(responseDraftReducer(state, { type: "undo-delete" })).toBe(state);
});

it("preserves bounds on edits and keeps at least one editable item", () => {
  let state = edit(createResponseDraftState(), "n".repeat(81), "t".repeat(5001));
  expect(selected(state).name).toHaveLength(80);
  expect(selected(state).text).toHaveLength(5000);
  while (state.templates.length > 1) state = responseDraftReducer(state, { type: "delete" });
  expect(state.templates).toHaveLength(1);
  expect(responseDraftReducer(state, { type: "delete" })).toBe(state);
});

it("ignores an unknown selection instead of replacing a draft with defaults", () => {
  const state = edit(createResponseDraftState(), "Conservar", "Texto vigente");
  expect(responseDraftReducer(state, { type: "select", id: "not-an-item" })).toBe(state);
});

it("provides commercial follow-up and payment verification drafts without promising confirmation", () => {
  const templates = createResponseDraftState().templates;
  expect(templates.find(item => item.name === "Seguimiento de cotización")?.text).toContain("reconfirman");
  expect(templates.find(item => item.name === "Verificación de pago")?.text).toContain("verificado el ingreso");
});

it("preserves recoverable drafts when an unknown runtime action arrives", () => {
  const state = responseDraftReducer(createResponseDraftState(), { type: "delete" });
  const unknown = { type: "unrecognized" } as unknown as Parameters<typeof responseDraftReducer>[1];
  expect(responseDraftReducer(state, unknown)).toBe(state);
  expect(responseDraftReducer(state, { type: "undo-delete" }).templates).toHaveLength(createResponseDraftState().templates.length);
});
