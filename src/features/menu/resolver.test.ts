import { describe, expect, it } from "vitest";

import { prioritizeToroMenuByAvailability, resolveToroMenu, resolveToroMenuIntent } from "./resolver";

const ready = (...capabilities: string[]) =>
  Object.fromEntries(capabilities.map((key) => [key, "READY" as const]));

describe("resolveToroMenu", () => {
  it("selects personal menu regardless of organization roles", () => {
    const menu = resolveToroMenu({
      mode: "personal",
      roles: ["ADMIN"],
      capabilityStates: ready("personal.today", "personal.calendar"),
    });

    expect(menu?.profileId).toBe("personal");
    expect(menu?.items.map((item) => item.key)).toEqual(["today", "calendar"]);
  });

  it("uses stable position code before display-name matching", () => {
    const menu = resolveToroMenu({
      mode: "organization",
      roles: ["EMPLEADO"],
      positionCode: "RECEPTION",
      positionName: "Front Desk",
      capabilityStates: ready("guest.arrivals_departures"),
    });

    expect(menu?.profileId).toBe("reception");
    expect(menu?.selectionReason).toBe("position_code:reception");
  });

  it("maps reception operations lead code to manager experience", () => {
    const menu = resolveToroMenu({
      mode: "organization",
      roles: ["EMPLEADO", "JEFE_DEPARTAMENTO"],
      positionCode: "RECEPTION_OPS_LEAD",
      capabilityStates: ready("operations.hotel_today"),
    });

    expect(menu?.profileId).toBe("manager");
    expect(menu?.selectionReason).toBe("position_code:reception_ops_lead");
  });

  it("uses position-specific maintenance profile before generic employee", () => {
    const menu = resolveToroMenu({
      mode: "organization",
      roles: ["EMPLEADO"],
      positionName: "Mantenimiento",
      capabilityStates: ready("maintenance.priorities", "maintenance.my_tasks"),
    });

    expect(menu?.profileId).toBe("maintenance");
    expect(menu?.selectionReason).toBe("position:maintenance");
  });

  it("uses manager profile for reception operational lead", () => {
    const menu = resolveToroMenu({
      mode: "organization",
      roles: ["EMPLEADO", "JEFE_DEPARTAMENTO"],
      positionName: "Recepción + Líder Operativa",
      capabilityStates: ready("operations.hotel_today"),
    });

    expect(menu?.profileId).toBe("manager");
  });

  it("uses reception profile for a reception employee", () => {
    const menu = resolveToroMenu({
      mode: "organization",
      roles: ["EMPLEADO"],
      positionName: "Recepción",
      capabilityStates: ready("guest.arrivals_departures", "hospitality.quote"),
    });

    expect(menu?.profileId).toBe("reception");
    expect(menu?.items.map((item) => item.key)).toEqual(["arrivals", "quote_sell"]);
  });

  it("selects booked guest menu from lifecycle", () => {
    const menu = resolveToroMenu({
      mode: "organization",
      externalAudience: "guest",
      guestLifecycle: "in_stay",
      capabilityStates: ready("guest.arrival", "guest.request_help"),
    });

    expect(menu?.profileId).toBe("guest_reserved");
    expect(menu?.selectionReason).toBe("guest_lifecycle:in_stay");
  });

  it("fails closed for unresolved capabilities", () => {
    const menu = resolveToroMenu({
      mode: "organization",
      roles: ["CONTABILIDAD"],
      capabilityStates: {
        "finance.obligations": "READY",
        "finance.collections": "HIDDEN",
        "finance.reconcile": "BLOCKED",
      },
    });

    expect(menu?.profileId).toBe("finance");
    expect(menu?.items.map((item) => [item.key, item.state])).toEqual([
      ["obligations", "READY"],
      ["reconcile", "BLOCKED"],
    ]);
    expect(menu?.hiddenCapabilityCount).toBeGreaterThan(0);
  });

  it("shows more control only when secondary options exist", () => {
    const withoutMore = resolveToroMenu({
      mode: "organization",
      roles: ["EMPLEADO"],
      capabilityStates: ready("people.my_day"),
      hasSecondaryOptions: false,
    });
    const withMore = resolveToroMenu({
      mode: "organization",
      roles: ["EMPLEADO"],
      capabilityStates: ready("people.my_day"),
      hasSecondaryOptions: true,
    });

    expect(withoutMore?.items.some((item) => item.key === "more")).toBe(false);
    expect(withMore?.items.some((item) => item.key === "more")).toBe(true);
  });

  it("puts readable options before blocked options while preserving relative order", () => {
    const menu = resolveToroMenu({
      mode: "organization",
      roles: ["EMPLEADO"],
      positionCode: "RECEPTION",
      capabilityStates: {
        "guest.arrivals_departures": "BLOCKED",
        "comms.guest_messages": "BLOCKED",
        "hospitality.quote": "BLOCKED",
        "catalog.rooms_villas": "READ_ONLY",
        "catalog.experiences": "READ_ONLY",
      },
    })!;

    const ordered = prioritizeToroMenuByAvailability(menu);

    expect(ordered.items.map((item) => [item.index, item.key, item.state])).toEqual([
      [1, "rooms_villas", "READ_ONLY"],
      [2, "experiences", "READ_ONLY"],
      [3, "arrivals", "BLOCKED"],
      [4, "guest_messages", "BLOCKED"],
      [5, "quote_sell", "BLOCKED"],
    ]);
  });

  it("returns null when no authorized internal profile can be resolved", () => {
    expect(resolveToroMenu({ mode: "organization", roles: [] })).toBeNull();
  });
});

describe("resolveToroMenuIntent", () => {
  const teamPhrases = [
    ["manager", "relevo", "operations.hotel_today"],
    ["manager", "turno actual", "operations.hotel_today"],
    ["manager", "qué pasa hoy", "operations.hotel_today"],
    ["manager", "asuntos pendientes", "operations.exceptions"],
    ["manager", "qué falta", "operations.exceptions"],
    ["manager", "pendientes", "operations.exceptions"],
    ["maintenance", "relevo", "maintenance.priorities"],
    ["maintenance", "urgencias", "maintenance.priorities"],
    ["maintenance", "prioridades", "maintenance.priorities"],
    ["maintenance", "pendientes", "maintenance.my_tasks"],
    ["maintenance", "trabajos pendientes", "maintenance.my_tasks"],
    ["maintenance", "mis tareas", "maintenance.my_tasks"],
  ];
  it.each(teamPhrases)("routes %s phrase '%s' within the authorized menu", (profile, phrase, capability) => {
    const context = profile === "manager" ? { roles: ["GERENCIA" as const] } : { roles: ["EMPLEADO" as const], positionCode: "MAINTENANCE" };
    const available = resolveToroMenu({ mode: "organization", ...context, capabilityStates: ready(capability) })!;
    const result = resolveToroMenuIntent(available, phrase);
    expect(result.kind).toBe("item");
    if (result.kind === "item") expect(result.item.capability).toBe(capability);
    const unavailable = resolveToroMenu({ mode: "organization", ...context, capabilityStates: {} })!;
    expect(resolveToroMenuIntent(unavailable, phrase).kind).toBe("unknown");
  });
  const menu = resolveToroMenu({
    mode: "organization",
    roles: ["EMPLEADO"],
    positionName: "Recepción",
    capabilityStates: ready(
      "guest.arrivals_departures",
      "comms.guest_messages",
      "hospitality.quote",
    ),
  })!;

  it("resolves current visible number", () => {
    const result = resolveToroMenuIntent(menu, "3");
    expect(result.kind).toBe("item");
    if (result.kind === "item") expect(result.item.key).toBe("quote_sell");
  });

  it("resolves alias keyword accent-insensitively", () => {
    const result = resolveToroMenuIntent(menu, "cotizar");
    expect(result.kind).toBe("item");
    if (result.kind === "item") {
      expect(result.item.capability).toBe("hospitality.quote");
      expect(result.matchedBy).toBe("exact");
    }
  });

  it("resolves an unambiguous option phrase inside natural language", () => {
    const result = resolveToroMenuIntent(menu, "quiero cotizar para 4 personas");
    expect(result.kind).toBe("item");
    if (result.kind === "item") {
      expect(result.item.capability).toBe("hospitality.quote");
      expect(result.matchedBy).toBe("phrase");
    }
  });

  it("does not execute when natural language matches multiple visible options", () => {
    const ambiguous = resolveToroMenu({
      mode: "organization",
      roles: ["EMPLEADO"],
      positionName: "Recepción",
      capabilityStates: ready("comms.guest_messages", "hospitality.quote"),
    })!;
    expect(resolveToroMenuIntent(ambiguous, "quiero mensajes y cotizar").kind).toBe("unknown");
  });

  it("resolves universal navigation", () => {
    expect(resolveToroMenuIntent(menu, "menú").kind).toBe("home");
    expect(resolveToroMenuIntent(menu, "atrás").kind).toBe("back");
    expect(resolveToroMenuIntent(menu, "+").kind).toBe("more");
    expect(resolveToroMenuIntent(menu, "ayuda").kind).toBe("help");
  });

  it("does not fuzzy-execute ambiguous free text", () => {
    expect(resolveToroMenuIntent(menu, "quiero hacer algo").kind).toBe("unknown");
  });
});
