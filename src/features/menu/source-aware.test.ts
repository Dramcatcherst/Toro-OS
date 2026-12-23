import { describe, expect, it } from "vitest";

import { evaluateSourceAwareCapabilityStates, summarizeKrossCurrentHealth } from "./source-aware";

const probe = (
  rows: number,
  options: { readable?: boolean; fresh?: boolean } = {},
) => ({
  readable: options.readable ?? true,
  rows,
  fresh: options.fresh,
});

describe("evaluateSourceAwareCapabilityStates", () => {
  it("enables current owner reads but keeps stale finance blocked", () => {
    const result = evaluateSourceAwareCapabilityStates(
      {
        "executive.brief": "BLOCKED",
        "executive.decisions": "BLOCKED",
        "projects.status": "BLOCKED",
        "operations.exceptions": "BLOCKED",
        "finance.exceptions": "BLOCKED",
      },
      {
        executiveDecisions: probe(23, { fresh: true }),
        projects: probe(41, { fresh: true }),
        tasks: probe(344, { fresh: true }),
        maintenanceEvents: probe(163, { fresh: true }),
        inspectionFieldCapture: probe(0),
        reservations: probe(33, { fresh: false }),
        currentReservationsSafe: probe(0),
        krossCurrentHealth: probe(0),
        stays: probe(0),
        rooms: probe(20),
        villas: probe(3),
        experiences: probe(85),
        bankTransactions: probe(1839, { fresh: false }),
      },
    );

    expect(result.states["executive.brief"]).toBe("READ_ONLY");
    expect(result.states["executive.decisions"]).toBe("READ_ONLY");
    expect(result.states["projects.status"]).toBe("READ_ONLY");
    expect(result.states["operations.exceptions"]).toBe("READ_ONLY");
    expect(result.states["finance.exceptions"]).toBe("BLOCKED");
  });

  it("enables catalog reads while live reception flows remain blocked", () => {
    const result = evaluateSourceAwareCapabilityStates(
      {
        "catalog.rooms_villas": "BLOCKED",
        "catalog.experiences": "BLOCKED",
        "guest.arrivals_departures": "BLOCKED",
        "hospitality.quote": "BLOCKED",
        "comms.guest_messages": "BLOCKED",
      },
      {
        executiveDecisions: probe(1, { fresh: true }),
        projects: probe(1, { fresh: true }),
        tasks: probe(1, { fresh: true }),
        maintenanceEvents: probe(1, { fresh: true }),
        inspectionFieldCapture: probe(0),
        reservations: probe(33, { fresh: false }),
        currentReservationsSafe: probe(0),
        krossCurrentHealth: probe(0),
        stays: probe(0),
        rooms: probe(20),
        villas: probe(3),
        experiences: probe(85),
        bankTransactions: probe(1, { fresh: false }),
      },
    );

    expect(result.states["catalog.rooms_villas"]).toBe("READ_ONLY");
    expect(result.states["catalog.experiences"]).toBe("READ_ONLY");
    expect(result.states["guest.arrivals_departures"]).toBe("BLOCKED");
    expect(result.states["hospitality.quote"]).toBe("BLOCKED");
    expect(result.states["comms.guest_messages"]).toBe("BLOCKED");
  });

  it("enables live arrivals only when the safe reservation view and Kross health both pass", () => {
    const result = evaluateSourceAwareCapabilityStates(
      {
        "guest.arrivals_departures": "BLOCKED",
      },
      {
        executiveDecisions: probe(0),
        projects: probe(0),
        tasks: probe(0),
        maintenanceEvents: probe(0),
        inspectionFieldCapture: probe(0),
        reservations: probe(33, { fresh: false }),
        currentReservationsSafe: probe(4),
        krossCurrentHealth: probe(1, { fresh: true }),
        stays: probe(0),
        rooms: probe(20),
        villas: probe(3),
        experiences: probe(85),
        bankTransactions: probe(0),
      },
    );

    expect(result.states["guest.arrivals_departures"]).toBe("READ_ONLY");
  });

  it("keeps live arrivals blocked if the safe view has rows but Kross health is not current-safe", () => {
    const result = evaluateSourceAwareCapabilityStates(
      {
        "guest.arrivals_departures": "BLOCKED",
      },
      {
        executiveDecisions: probe(0),
        projects: probe(0),
        tasks: probe(0),
        maintenanceEvents: probe(0),
        inspectionFieldCapture: probe(0),
        reservations: probe(33, { fresh: false }),
        currentReservationsSafe: probe(4),
        krossCurrentHealth: probe(0),
        stays: probe(0),
        rooms: probe(20),
        villas: probe(3),
        experiences: probe(85),
        bankTransactions: probe(0),
      },
    );

    expect(result.states["guest.arrivals_departures"]).toBe("BLOCKED");
  });

  it("uses current field-capture data for maintenance priorities", () => {
    const result = evaluateSourceAwareCapabilityStates(
      {
        "maintenance.priorities": "BLOCKED",
      },
      {
        executiveDecisions: probe(0),
        projects: probe(0),
        tasks: probe(0),
        maintenanceEvents: probe(1, { fresh: false }),
        inspectionFieldCapture: probe(21, { fresh: true }),
        reservations: probe(0),
        currentReservationsSafe: probe(0),
        krossCurrentHealth: probe(0),
        stays: probe(0),
        rooms: probe(0),
        villas: probe(0),
        experiences: probe(0),
        bankTransactions: probe(0),
      },
    );

    expect(result.states["maintenance.priorities"]).toBe("READ_ONLY");
  });

  it("keeps maintenance priorities blocked when field capture and maintenance events are not current", () => {
    const result = evaluateSourceAwareCapabilityStates(
      {
        "maintenance.priorities": "BLOCKED",
      },
      {
        executiveDecisions: probe(0),
        projects: probe(0),
        tasks: probe(0),
        maintenanceEvents: probe(1, { fresh: false }),
        inspectionFieldCapture: probe(21, { fresh: false }),
        reservations: probe(0),
        currentReservationsSafe: probe(0),
        krossCurrentHealth: probe(0),
        stays: probe(0),
        rooms: probe(0),
        villas: probe(0),
        experiences: probe(0),
        bankTransactions: probe(0),
      },
    );

    expect(result.states["maintenance.priorities"]).toBe("BLOCKED");
  });

  it("fails closed when a source is unreadable", () => {
    const result = evaluateSourceAwareCapabilityStates(
      { "projects.status": "BLOCKED" },
      {
        executiveDecisions: probe(0, { readable: false }),
        projects: probe(41, { readable: false }),
        tasks: probe(0, { readable: false }),
        maintenanceEvents: probe(0, { readable: false }),
        inspectionFieldCapture: probe(0),
        reservations: probe(0, { readable: false }),
        currentReservationsSafe: probe(0, { readable: false }),
        krossCurrentHealth: probe(0, { readable: false }),
        stays: probe(0, { readable: false }),
        rooms: probe(0, { readable: false }),
        villas: probe(0, { readable: false }),
        experiences: probe(0, { readable: false }),
        bankTransactions: probe(0, { readable: false }),
      },
    );

    expect(result.states["projects.status"]).toBe("BLOCKED");
  });
});

describe("summarizeKrossCurrentHealth", () => {
  const now = "2026-12-23T19:10:00Z";
  const row = {
    snapshot_kind: "arrivals_departures_snapshot",
    source_as_of: "2026-12-23T19:00:00Z",
    observed_at: "2026-12-23T19:01:00Z",
    live_required: true, freshness_status: "fresh", safe_for_current_state: true,
    use_as_current_state: true, max_expected_age: "01:00:00",
  };
  it.each([
    { use_as_current_state: false }, { use_as_current_state: undefined },
    { max_expected_age: null }, { max_expected_age: "00:05:00" },
    { snapshot_kind: "forecast_aggregate_staging" },
    { snapshot_kind: "breakfast_operations_snapshot" },
    { source_as_of: "2026-12-22T19:34:00Z" },
    { observed_at: "2026-12-23T18:59:00Z" },
    { live_required: false },
  ])("does not grant menu access from unadmitted, expired or unrelated evidence %j", override => {
    expect(summarizeKrossCurrentHealth([{ ...row, ...override }], now)).toEqual({ readable: true, rows: 0, fresh: false });
  });
  it("only counts the valid current row", () => {
    expect(summarizeKrossCurrentHealth([row, { ...row, use_as_current_state: false }], now)).toEqual({ readable: true, rows: 1, fresh: true });
  });
  it.each([null, {}, Array(26).fill(row)])("fails closed on malformed or truncated input", rows => {
    expect(summarizeKrossCurrentHealth(rows, now)).toEqual({ readable: false, rows: 0, fresh: false });
  });
});
