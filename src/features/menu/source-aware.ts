import { safeCurrentKrossHealth } from "../kross/acceptance";
import type { ToroMenuAvailabilityState } from "./types";

export type ToroSourceProbe = {
  readable: boolean;
  rows: number;
  latestAt?: string | null;
  fresh?: boolean;
};

/** This bounded probe only counts a current, admitted arrivals/stays source. */
export function summarizeKrossCurrentHealth(rows: unknown, evaluatedAt: string): ToroSourceProbe {
  if (!Array.isArray(rows) || rows.length > 25) return { readable: false, rows: 0, fresh: false };
  const eligibleKinds = new Set(["arrivals_departures_snapshot", "deduplicated_daily_movement_snapshot",
    "reservation_list_current_assisted", "stay_snapshot"]);
  const eligible = rows.filter(row => row && typeof row === "object" &&
    eligibleKinds.has(row.snapshot_kind) && safeCurrentKrossHealth(row, evaluatedAt));
  return { readable: true, rows: eligible.length, fresh: eligible.length > 0 };
}

export type ToroMenuSourceSnapshot = {
  executiveDecisions: ToroSourceProbe;
  projects: ToroSourceProbe;
  tasks: ToroSourceProbe;
  maintenanceEvents: ToroSourceProbe;
  inspectionFieldCapture: ToroSourceProbe;
  reservations: ToroSourceProbe;
  currentReservationsSafe: ToroSourceProbe;
  krossCurrentHealth: ToroSourceProbe;
  stays: ToroSourceProbe;
  rooms: ToroSourceProbe;
  villas: ToroSourceProbe;
  experiences: ToroSourceProbe;
  bankTransactions: ToroSourceProbe;
};

export type ToroSourceReadiness = {
  readyReads: string[];
  blockedReads: string[];
};

function usable(probe: ToroSourceProbe) {
  return probe.readable && probe.rows > 0;
}

function current(probe: ToroSourceProbe) {
  return usable(probe) && probe.fresh === true;
}

export function evaluateSourceAwareCapabilityStates(
  baseline: Record<string, ToroMenuAvailabilityState>,
  snapshot: ToroMenuSourceSnapshot,
): {
  states: Record<string, ToroMenuAvailabilityState>;
  readiness: ToroSourceReadiness;
} {
  const states = { ...baseline };
  const readyReads: string[] = [];
  const blockedReads: string[] = [];

  const enableRead = (capability: string, label: string, condition: boolean) => {
    if (!(capability in states)) return;

    if (condition) {
      states[capability] = "READ_ONLY";
      readyReads.push(label);
    } else {
      states[capability] = "BLOCKED";
      blockedReads.push(label);
    }
  };

  // Owner/executive: canonical TORO-owned data updated through current runtime.
  enableRead(
    "executive.brief",
    "Resumen ejecutivo",
    current(snapshot.executiveDecisions) &&
      current(snapshot.projects) &&
      current(snapshot.tasks),
  );
  enableRead(
    "executive.decisions",
    "Decisiones",
    current(snapshot.executiveDecisions),
  );
  enableRead("projects.status", "Proyectos", current(snapshot.projects));
  enableRead(
    "operations.exceptions",
    "Excepciones operativas",
    current(snapshot.tasks) || current(snapshot.maintenanceEvents),
  );

  // Finance remains closed unless the cash source is readable and fresh.
  enableRead(
    "finance.exceptions",
    "Caja / finanzas actuales",
    usable(snapshot.bankTransactions) && snapshot.bankTransactions.fresh === true,
  );

  // Reception: catalog knowledge is safe to read, live operational truth is not.
  enableRead(
    "catalog.rooms_villas",
    "Habitaciones y villas",
    usable(snapshot.rooms) && usable(snapshot.villas),
  );
  enableRead(
    "catalog.experiences",
    "Experiencias",
    usable(snapshot.experiences),
  );
  enableRead(
    "guest.arrivals_departures",
    "Llegadas y salidas live",
    usable(snapshot.currentReservationsSafe) &&
      current(snapshot.krossCurrentHealth),
  );

  // A snapshot is not live PMS authority, so quote remains blocked here.
  if ("hospitality.quote" in states) {
    states["hospitality.quote"] = "BLOCKED";
    if (!blockedReads.includes("Cotización live")) blockedReads.push("Cotización live");
  }

  // Guest inbox stays blocked until channel/runtime identity and continuity are verified.
  if ("comms.guest_messages" in states) {
    states["comms.guest_messages"] = "BLOCKED";
    if (!blockedReads.includes("Inbox omnicanal live")) blockedReads.push("Inbox omnicanal live");
  }

  // Maintenance can safely see priorities from TORO-owned operational data.
  enableRead(
    "maintenance.priorities",
    "Prioridades de mantenimiento",
    current(snapshot.inspectionFieldCapture) || current(snapshot.maintenanceEvents),
  );
  enableRead(
    "maintenance.my_tasks",
    "Tareas de mantenimiento",
    current(snapshot.tasks) && current(snapshot.maintenanceEvents),
  );

  // Manager high-level operational read.
  enableRead(
    "operations.hotel_today",
    "Hotel hoy",
    current(snapshot.tasks) || current(snapshot.maintenanceEvents),
  );

  return {
    states,
    readiness: {
      readyReads: [...new Set(readyReads)],
      blockedReads: [...new Set(blockedReads)],
    },
  };
}
