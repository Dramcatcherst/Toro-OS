function numericRoomLabel(digits: string): string {
  return `#${digits.replace(/^0+(?=\d)/, "")}`;
}

/** Present the room identifier as supplied by the hotel, shortening purely numeric codes. */
export function formatRoomIdentifier(value: unknown): string | null {
  if (typeof value === "number") return Number.isSafeInteger(value) && value >= 0 ? `#${value}` : null;
  if (typeof value !== "string") return null;
  const identifier = value.trim();
  if (!identifier) return null;
  const number = identifier.match(/^(?:(?:habitaci[oó]n|hab\.?|room)\s+)?#?\s*(\d+)$/i);
  return number ? numericRoomLabel(number[1]) : identifier;
}

export function roomCatalogueLabels(roomNumber: unknown, displayName: string | null) {
  const number = formatRoomIdentifier(roomNumber);
  const name = formatRoomIdentifier(displayName);
  return { title: name ?? number ?? "Habitación", secondaryCode: name && number !== name ? number : null };
}

// Quoted text is part of the source record. Match it before looking for explicit room references.
const roomInTask = /"[^"\n]*"|«[^»\n]*»|“[^”\n]*”|‘[^’\n]*’|'[^'\n]*'|`[^`\n]*`|\b(?:habitaci[oó]n|hab\.?|room)[ \t]+#?[ \t]*(\d+)(?=$|\s|[.,:;!?)](?=\s|$))/gi;

export function formatTaskRoomMentions(text: string): string {
  return text.replace(roomInTask, (original, digits) => digits ? numericRoomLabel(digits) : original);
}
