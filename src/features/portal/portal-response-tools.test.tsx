import { expect, it } from "vitest";
import { pendingMessageFields } from "./portal-response-tools";

it("selects the exact editable field in pasted messages with emoji, repeated fields and accented names", () => {
  const message = "¡Hola 🌴! {huésped}.\n\nA las {{hora}} o {hora}. Importe ₡500.";
  const fields = pendingMessageFields(message);
  expect(fields.map(field => field.name)).toEqual(["huésped", "hora", "hora"]);
  expect(fields.map(({ start, end }) => message.slice(start, end))).toEqual(["{huésped}", "{{hora}}", "{hora}"]);
});

it("keeps prices, punctuation, empty braces and multiline prose as literal text", () => {
  expect(pendingMessageFields("Mañana ₡500. {a: 1} {}\n\n{dos\nlíneas}")).toEqual([]);
});
