import { parseExpectedMinor } from "./cash-calculation";

export function calculateQuote(nights: string, rooms: string, rate: string, extras: string, discount: string) {
  if (!/^\d{1,3}$/.test(nights) || !/^\d{1,2}$/.test(rooms)) return null;
  const n = Number(nights), q = Number(rooms);
  if (n < 1 || n > 365 || q < 1 || q > 23) return null;
  const [r, e, d] = [rate, extras, discount].map(parseExpectedMinor);
  if (r.value === null || e.value === null || d.value === null || r.error || e.error || d.error) return null;
  const lodgingMinor = n * q * r.value;
  const grossMinor = lodgingMinor + e.value;
  if (!Number.isSafeInteger(grossMinor) || d.value > grossMinor) return null;
  return { roomNights: n * q, lodgingMinor, grossMinor, totalMinor: grossMinor - d.value };
}
