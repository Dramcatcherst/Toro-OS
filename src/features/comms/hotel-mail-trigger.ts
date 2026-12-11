import { parseSingleMailAddress, toroMailMessageKey } from "./mail-message-identity";

export type HotelMailDepartment =
  | "reception"
  | "management"
  | "finance"
  | "systems"
  | "none";

export type HotelMailSignal =
  | "reservation_candidate"
  | "reservation_change_candidate"
  | "guest_prearrival_update"
  | "guest_attention"
  | "payment_review"
  | "security_alert"
  | "system_alert"
  | "informational"
  | "unclassified";

export type HotelMailTriggerInput = {
  /** Stable physical provider mailbox identity; aliases share this key, connector sessions do not own it. */
  physicalAccountRef: string;
  providerMessageId: string;
  from: string;
  subject: string;
  snippet?: string;
  labels?: readonly string[];
};

type HotelMailMatch = {
  signal: HotelMailSignal;
  department: HotelMailDepartment;
  attention: "critical" | "today" | "review" | "informational";
  visualQueue: boolean;
  gmailLabels: string[];
  reservationGate:
    | "kross_read_reconciliation_required"
    | "kross_source_observation"
    | "not_applicable";
};

/** Classifications share a source; they are not separate messages or executed effects. */
export type HotelMailIntent = HotelMailMatch & { sourceMessageKey: string };

export type HotelMailTrigger = HotelMailMatch & {
  /** Primary legacy fields remain available; consumers must inspect all intents. */
  intents: HotelMailIntent[];
  departments: HotelMailDepartment[];
  canMutateReservation: false;
  canSend: false;
  dedupeKey: string;
};

function normalized(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function includesAny(value: string, terms: readonly string[]) {
  return terms.some((term) => value.includes(term));
}

function trigger(
  input: HotelMailTriggerInput,
  matches: HotelMailMatch[],
): HotelMailTrigger {
  const dedupeKey = toroMailMessageKey({ provider: "gmail", physicalAccountRef: input.physicalAccountRef, providerMessageId: input.providerMessageId });
  if (!dedupeKey) throw new Error("Hotel mail requires verified account and native message IDs.");
  const rank = { critical: 3, today: 2, review: 1, informational: 0 } as const;
  // Stable priority sort preserves the existing classification precedence for ties.
  const unique = [...new Map(matches.map((match) => [match.signal, match])).values()]
    .sort((a, b) => rank[b.attention] - rank[a.attention]);
  const primary = unique[0];
  if (!primary) throw new Error("Hotel mail requires a classification.");
  const reservationGate = unique.some((match) => match.reservationGate === "kross_read_reconciliation_required")
    ? "kross_read_reconciliation_required"
    : unique.some((match) => match.reservationGate === "kross_source_observation")
      ? "kross_source_observation"
      : "not_applicable";
  return {
    ...primary,
    visualQueue: unique.some((match) => match.visualQueue),
    gmailLabels: [...new Set(unique.flatMap((match) => match.gmailLabels))],
    reservationGate,
    intents: unique.map((match) => ({ ...match, sourceMessageKey: dedupeKey })),
    departments: [...new Set(unique.map((match) => match.department))],
    canMutateReservation: false,
    canSend: false,
    dedupeKey,
  };
}

/**
 * Converts hotel-mail metadata into a visual work queue. This classifier never
 * writes Kross: reservation-like mail is only a reconciliation candidate.
 * Metadata hints can restrict a later preparation; they never authenticate a
 * sender, approve an action or prove that these are all the message's intents.
 */
export function classifyHotelMailTrigger(
  input: HotelMailTriggerInput,
): HotelMailTrigger {
  const sender = parseSingleMailAddress(input.from) ?? "";
  const senderDomain = sender.split("@")[1] ?? "";
  const content = normalized(`${input.subject} ${input.snippet ?? ""}`);
  const labels = new Set(input.labels ?? []);
  const matches: HotelMailMatch[] = [];

  const isSecurity = includesAny(content, [
    "new sign-in",
    "new login",
    "reset your password",
    "password reset",
    "security alert",
    "inicio de sesion",
    "restablecer tu contrasena",
  ]);
  if (isSecurity) {
    matches.push({
      signal: "security_alert",
      department: "management",
      attention: "critical",
      visualQueue: true,
      gmailLabels: ["30 · SEGURIDAD"],
      reservationGate: "not_applicable",
    });
  }

  if (sender === "notifications@github.com" || sender === "notifications@vercel.com") {
    const providerLabel = sender === "notifications@github.com"
      ? "40.1 · GITHUB / CI"
      : "40.2 · VERCEL / DEPLOYS";
    matches.push({
      signal: "system_alert",
      department: "systems",
      attention: includesAny(content, ["failed", "failure", "error"]) ? "today" : "review",
      visualQueue: true,
      gmailLabels: ["40 · SISTEMAS", providerLabel],
      reservationGate: "not_applicable",
    });
  }

  if (includesAny(content, ["comprobante", "payment proof", "payment", "pago", "terminal", "recibo", "refund", "reembolso", "devolucion", "invoice", "factura"])) {
    matches.push({
      signal: "payment_review",
      department: "finance",
      attention: "today",
      visualQueue: true,
      gmailLabels: ["20 · FINANZAS", "20.2 · FACTURAS / RECIBOS"],
      reservationGate: "not_applicable",
    });
  }

  const isKross = senderDomain === "krossbooking.com";
  if (
    isKross &&
    includesAny(content, ["guest portal", "checklist completion", "online check-in"])
  ) {
    matches.push({
      signal: "guest_prearrival_update",
      department: "reception",
      attention: "today",
      visualQueue: true,
      gmailLabels: ["10 · HUÉSPEDES & RESERVAS"],
      reservationGate: "kross_source_observation",
    });
  }

  // Exact mailbox/domain hints classify metadata only; they never authenticate a sender.
  const isReservationSource = ["booking.com", "airbnb.com", "expedia.com"].includes(senderDomain) ||
    sender === "notifications@wespeak.news";
  const isReservationChange = includesAny(content, [
    "cancelacion",
    "cancellation",
    "modificacion de reserva",
    "reservation modification",
    "change reservation",
  ]);
  // A guest can also ask to change a reservation directly. Requiring explicit
  // reservation context avoids treating every subscription cancellation as PMS work.
  const hasReservationContext = includesAny(content, ["reserva", "reservation", "booking", "estancia"]);
  const hasReservationCancellationVerb = hasReservationContext &&
    /\b(?:cancel(?:led|ed|ling|ing)?|cancelar|cancela|cancele|cancelad[oa]s?)\b/.test(content);
  if ((isReservationChange && (isReservationSource || hasReservationContext)) || hasReservationCancellationVerb) {
    matches.push({
      signal: "reservation_change_candidate",
      department: "reception",
      attention: "critical",
      visualQueue: true,
      gmailLabels: ["00 · URGENTE", "10 · HUÉSPEDES & RESERVAS"],
      reservationGate: "kross_read_reconciliation_required",
    });
  }

  const isReservationCandidate =
    isReservationSource &&
    includesAny(content, [
      "new reservation",
      "nueva reserva",
      "booking confirmation",
      "reservation confirmation",
      "realizar reserva",
      "desea reservar",
    ]);
  if (isReservationCandidate) {
    matches.push({
      signal: "reservation_candidate",
      department: "reception",
      attention: "critical",
      visualQueue: true,
      gmailLabels: ["00 · URGENTE", "10 · HUÉSPEDES & RESERVAS"],
      reservationGate: "kross_read_reconciliation_required",
    });
  }

  if (sender === "notifications@wespeak.news" && matches.length === 0) {
    matches.push({
      signal: "guest_attention",
      department: "reception",
      attention: "today",
      visualQueue: true,
      gmailLabels: ["10 · HUÉSPEDES & RESERVAS"],
      reservationGate: "kross_read_reconciliation_required",
    });
  }

  if (matches.length === 0 && labels.has("CATEGORY_PROMOTIONS")) {
    matches.push({
      signal: "informational",
      department: "none",
      attention: "informational",
      visualQueue: false,
      gmailLabels: ["90 · AUTOMÁTICO / LECTURA"],
      reservationGate: "not_applicable",
    });
  }

  if (matches.length === 0) {
    matches.push({
      signal: "unclassified",
      department: "management",
      attention: "review",
      visualQueue: true,
      gmailLabels: ["02 · SEGUIMIENTO"],
      reservationGate: "not_applicable",
    });
  }
  return trigger(input, matches);
}
