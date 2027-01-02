// A direct verified mirror and a consumer's informational window are separate gates.
export const KROSS_LIVE_CEILING_MS = 6 * 60 * 60 * 1000;
export const KROSS_INFORMATION_MS = 60 * 60 * 1000;

export function isDateOnly(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const timestamp = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value;
}

export function evidenceTime(value: string) {
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.exec(value);
  if (!match || !isDateOnly(match[1]) || Number(match[2]) > 23 || Number(match[3]) > 59 || Number(match[4]) > 59) return Number.NaN;
  return Date.parse(value);
}

export function krossWindow(source: string | null, observed: string | null, now: number, ceilingMs: number) {
  const from = evidenceTime(source ?? "");
  const seen = evidenceTime(observed ?? "");
  if (!Number.isFinite(now) || !(from <= seen && seen <= now)) return "unknown";
  return now - from <= ceilingMs ? "current" : "stale";
}
