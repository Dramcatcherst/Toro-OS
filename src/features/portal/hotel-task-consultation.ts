/** A reference for resuming a read. Possessing it never grants access to the task. */
export type TaskCheckpoint = { reference: string; updatedAt: string };

export function taskHandoff(checkpoint: TaskCheckpoint) {
  return [
    `TORO-TAREA ${checkpoint.reference} ${new Date(checkpoint.updatedAt).toISOString()}`,
    "Continúa el seguimiento de la tarea existente en operations.tasks dentro del ámbito autorizado.",
    "Comprueba su estado y el último cambio en la fuente. Informa qué requiere atención, qué evidencia falta y cuál es el siguiente paso en el mismo expediente.",
  ].join("\n");
}

export function readTaskCheckpoint(text: string): TaskCheckpoint | null {
  if (text.length > 1200) return null;
  const lines = text.trim().split(/\r?\n/).map(line => line.trim()).filter(line => line.startsWith("TORO-TAREA "));
  if (lines.length !== 1) return null;
  const match = /^TORO-TAREA ([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}) (\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z)$/i.exec(lines[0]);
  if (!match || !Number.isFinite(Date.parse(match[2])) || new Date(match[2]).toISOString() !== match[2]) return null;
  return { reference: match[1].toLowerCase(), updatedAt: match[2] };
}

export function compareTaskCut(current: string, previous: string) {
  const delta = Date.parse(current) - Date.parse(previous);
  if (delta > 0) return "TORO registra un cambio posterior al corte de referencia.";
  if (delta < 0) return "El corte consultado es anterior al de referencia. Comprueba la vigencia en la fuente.";
  return "La fecha del último cambio coincide con el corte de referencia.";
}
