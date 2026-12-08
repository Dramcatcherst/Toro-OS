import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { compareTaskCut, readTaskCheckpoint, taskHandoff } from "./hotel-task-consultation";
import { HotelOperationalDesk } from "./hotel-operational-desk";
import { HotelTaskConsultation } from "./hotel-task-consultation-control";

const cut = { reference: "11111111-1111-4111-8111-111111111111", updatedAt: "2026-12-07T12:00:00.000Z" };

it("can resume from the exact receipt or the full handoff without exporting hotel records", () => {
  const selected = { ...cut, title: "Private task", owner: "Private person" };
  const prompt = taskHandoff(selected);
  expect(readTaskCheckpoint(prompt)).toEqual(cut);
  expect(readTaskCheckpoint(prompt.split("\n")[0])).toEqual(cut);
  expect(prompt).toContain("operations.tasks");
  expect(prompt).not.toMatch(/Private|https?:\/\//);
});

it("rejects malformed dates, missing references and ambiguous pasted handoffs", () => {
  const prompt = taskHandoff(cut);
  for (const value of ["", prompt + "\n" + prompt, prompt.replace("12-07", "02-31"),
    prompt.replace(cut.reference, "otra propiedad"), "x".repeat(1201)]) expect(readTaskCheckpoint(value)).toBeNull();
});

it("compares the source change date independently of browser time and read time", () => {
  expect(compareTaskCut("2026-12-08T01:00:00Z", cut.updatedAt)).toContain("cambio posterior");
  expect(compareTaskCut("2026-12-07T06:00:00-06:00", cut.updatedAt)).toContain("coincide");
  expect(compareTaskCut("2026-12-06T01:00:00Z", cut.updatedAt)).toContain("anterior");
});

it("keeps selected case data out of links and never displays source records on a failed read", () => {
  const tasks = [{ ...cut, title: "Caso visible", detail: <p>Resultado privado</p> }];
  const available = renderToStaticMarkup(<HotelTaskConsultation available tasks={tasks} readAt={cut.updatedAt} />);
  expect(available).toContain("Caso visible");
  expect(available).not.toMatch(/href=|action=|Resultado privado/);
  const failed = renderToStaticMarkup(<HotelTaskConsultation available={false} tasks={tasks} readAt={null} />);
  expect(failed).toContain("No se pudo consultar");
  expect(failed).not.toMatch(/Caso visible|Resultado privado|11111111/);
});

it("puts the list return control in each task disclosure and keeps one task consultation for the desk", () => {
  const sample = [7, 70].map(room => ({
    canonicalRef: `11111111-1111-4111-8111-${String(room).padStart(12, "0")}`,
    title: `Ingreso #${room}`, area: "Recepción", owner: null, priority: "low", status: "planned",
    dueDate: null, sourceSystem: null, updatedAt: cut.updatedAt, needsRevalidation: false,
  }));
  const html = renderToStaticMarkup(<HotelOperationalDesk
    source={{ state: "ready", items: sample, rowsRead: 2, total: null, limitReached: false }}
    readAt={cut.updatedAt} notesHref="#notas" newNoteHref="#nueva-nota" />);
  const rows = html.match(/<li>[\s\S]*?<\/li>/g) ?? [];
  expect(rows).toHaveLength(2);
  for (const [index, row] of rows.entries()) {
    expect(row).toContain(sample[index].title);
    expect(row).toContain("Volver a la lista");
  }
  expect(html.match(/Consultar y retomar una tarea/g)).toHaveLength(1);
});
