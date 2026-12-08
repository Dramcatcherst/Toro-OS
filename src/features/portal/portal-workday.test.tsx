import { expect, it } from "vitest";
import { emptyHotelOperations, type HotelTask } from "./hotel-operations";
import { resolveWorkday } from "./portal-workday";

it("counts only displayed tasks and their review flags in the shortcut, preserving source and access states", () => {
  const menu = { menu: null, focusableCapabilities: [], capabilityAlternatives: {} };
  const view = emptyHotelOperations("ready", "ready");
  const task: HotelTask = { canonicalRef: "test-case", title: "Caso", status: "planned", priority: "normal",
    area: "Recepción", owner: null, dueDate: null, sourceSystem: null, updatedAt: "2026-12-08T01:00:00Z", needsRevalidation: true };
  view.tasks.items = [task];
  view.tasks.rowsRead = 200;
  expect(resolveWorkday(menu, view, false).taskNote).toBe("1 tarea visible en la muestra · 1 por revalidar.");
  view.tasks.items.push({ ...task, canonicalRef: "test-2", needsRevalidation: false });
  expect(resolveWorkday(menu, view, false).taskNote).toBe("2 tareas visibles en la muestra · 1 por revalidar.");
  expect(resolveWorkday(menu, emptyHotelOperations("ready", "ready"), false).taskNote).toContain("La muestra consultada no contiene");
  expect(resolveWorkday(menu, emptyHotelOperations("unavailable"), false).taskNote).toContain("no está disponible");
  expect(resolveWorkday(menu, emptyHotelOperations("denied"), false).taskNote).toBeNull();
});
