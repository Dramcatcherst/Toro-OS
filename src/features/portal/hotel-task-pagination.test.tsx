import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { HotelTaskList } from "./hotel-task-list";
import type { HotelTask } from "./hotel-operations";

const tasks: HotelTask[] = Array.from({ length: 40 }, (_, index) => ({
  canonicalRef: `task-${index + 1}`, title: `Asunto sintético ${index + 1}`,
  status: "pending", priority: "normal", area: "Prueba", owner: "Persona de prueba",
  dueDate: null, sourceSystem: "TORO", updatedAt: "2026-09-10T12:00:00Z", needsRevalidation: true,
}));

// Catch rendering every available row instead of providing a bounded, reachable page.
it("shows the first page without mounting all forty cases or claiming a global total", () => {
  const html = renderToStaticMarkup(<HotelTaskList items={tasks} />);
  expect(html).toContain("Asunto sintético 1");
  expect(html).not.toContain("Asunto sintético 40");
  expect(html).toContain("Siguiente página");
  expect(html).toContain("40 asuntos disponibles");
  expect(html).toContain("Total de asuntos sin confirmar");
});

// Catch a row that drops the real deadline and conflates it with a source/read date.
it("keeps an explicit missing deadline and work state in the compact row", () => {
  const html = renderToStaticMarkup(<HotelTaskList items={tasks.slice(0, 1)} />);
  expect(html).toContain("Sin fecha");
  expect(html).toContain("Pendiente");
  expect(html).toContain("Falta comprobarlo");
});
