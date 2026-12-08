import { expect, it } from "vitest";
import { formatRoomIdentifier, formatTaskRoomMentions, roomCatalogueLabels } from "./room-label";

it.each([
  [7, "#7"], ["07", "#7"], ["#007", "#7"], ["Habitación #07", "#7"], ["room 07", "#7"],
  [0, "#0"], ["Habitación A07", "Habitación A07"], ["A07", "A07"], ["07B", "07B"], ["Villa Mirador", "Villa Mirador"],
  [null, null], ["  ", null], [1.5, null],
])("formats only purely numeric room identifiers (%s)", (value, expected) => {
  expect(formatRoomIdentifier(value)).toBe(expected);
});

it("shows the authorized unit name and a distinct room code only once", () => {
  expect(roomCatalogueLabels("07", "Villa Mirador")).toEqual({ title: "Villa Mirador", secondaryCode: "#7" });
  expect(roomCatalogueLabels("A07", "A07")).toEqual({ title: "A07", secondaryCode: null });
  expect(roomCatalogueLabels(7, "Room 007")).toEqual({ title: "#7", secondaryCode: null });
  expect(roomCatalogueLabels("07", null)).toEqual({ title: "#7", secondaryCode: null });
  expect(roomCatalogueLabels(null, null)).toEqual({ title: "Habitación", secondaryCode: null });
});

it("formats explicit numeric room references without rewriting other IDs, codes, dates or quotations", () => {
  const input = 'Revisar habitación 007, room 09 y Hab. #08. Caso #07, Hab A07, Room 07-B, Room 07/04, pago 07. «Retirar de habitación 01»; "habitación 02".';
  const expected = 'Revisar #7, #9 y #8. Caso #07, Hab A07, Room 07-B, Room 07/04, pago 07. «Retirar de habitación 01»; "habitación 02".';
  expect(formatTaskRoomMentions(input)).toBe(expected);
  expect(formatTaskRoomMentions(expected)).toBe(expected);
});
