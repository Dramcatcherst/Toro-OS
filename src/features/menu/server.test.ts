import { beforeEach, describe, expect, it, vi } from "vitest";

const { resolveToroContextMock } = vi.hoisted(() => ({
  resolveToroContextMock: vi.fn(),
}));

vi.mock("@/features/context/resolver", () => ({
  resolveToroContext: resolveToroContextMock,
}));

import { probeArrivals, probeLatest, resolveCurrentToroReadOnlyMenu } from "./server";

describe("resolveCurrentToroReadOnlyMenu", () => {
  beforeEach(() => {
    resolveToroContextMock.mockReset();
  });

  it("builds a reception menu from real resolved position context", async () => {
    resolveToroContextMock.mockResolvedValue({
      userId: "user-1",
      email: "qa@example.invalid",
      displayName: "Camila QA",
      mode: "organization",
      orgId: "org-1",
      membership: {
        orgId: "org-1",
        membershipId: null,
        membershipType: "employee",
        status: "active",
        roles: ["EMPLEADO"],
        employeeId: "employee-1",
        employeePreferredName: "Camila",
        positionId: "position-1",
        positionCode: "RECEPTION",
        positionName: "Recepción",
        workArea: "Recepción",
        source: "legacy_user_roles",
      },
      availableOrgIds: ["org-1"],
      allowedDataScopes: ["work_private", "work_org", "shared", "system"],
      allowedTools: [],
      canUsePersonalVault: false,
      canUseOrganizationData: true,
      requiresContextChoice: false,
    });

    const view = await resolveCurrentToroReadOnlyMenu();

    expect(view?.state).toBe("resolved");
    expect(view?.preferredDisplayName).toBe("Camila");
    expect(view?.menu?.profileId).toBe("reception");
    expect(
      view?.menu?.items.find((item) => item.capability === "hospitality.quote")?.state,
    ).toBe("BLOCKED");
    expect(
      view?.menu?.items.find((item) => item.capability === "guest.arrivals_departures")?.state,
    ).toBe("BLOCKED");
    expect(view?.capabilityNotes["hospitality.quote"]).toBe(
      "Cotizar exige precio y disponibilidad live del PMS.",
    );
    expect(view?.capabilityNotes["guest.arrivals_departures"]).toBe(
      "Falta verdad live de reservas/estancias del PMS.",
    );
    expect(view?.capabilityAlternatives["hospitality.quote"]).toEqual({
      label: "Preparar búsqueda en Kross",
      href: "/booking-assist",
      note:
        "TORO prepara fechas y ocupación; Kross confirma tarifas, disponibilidad y reserva final.",
      external: false,
    });
  });

  it("does not choose an organization when explicit context choice is required", async () => {
    resolveToroContextMock.mockResolvedValue({
      userId: "user-1",
      email: "qa@example.invalid",
      displayName: "QA",
      mode: "organization",
      orgId: null,
      membership: null,
      availableOrgIds: ["org-1", "org-2"],
      allowedDataScopes: ["system"],
      allowedTools: [],
      canUsePersonalVault: false,
      canUseOrganizationData: false,
      requiresContextChoice: true,
    });

    const view = await resolveCurrentToroReadOnlyMenu();

    expect(view?.state).toBe("context_choice_required");
    expect(view?.menu).toBeNull();
  });

  it("returns null when authenticated context cannot be resolved", async () => {
    resolveToroContextMock.mockResolvedValue(null);
    await expect(resolveCurrentToroReadOnlyMenu()).resolves.toBeNull();
  });
});

describe("maintenance round coverage", () => {
  const property = "11111111-1111-4111-8111-111111111111";
  const key = "MNT-DAILY-P0-P1-20261008";
  const check = (index: number) => ({
    check_id: "22222222-2222-4222-8222-" + String(index).padStart(12, "0"),
    area_label: "Zona", check_text: "Control " + index,
    result_status: "pending" as string | null, requires_supervisor_review: true, closure_ready: false,
  });
  async function read(rows: ReturnType<typeof check>[], count: number | null = rows.length, error = false) {
    const { readMaintenanceRound } = await import("./maintenance-round");
    const client = {
      schema: vi.fn().mockReturnThis(), from: vi.fn().mockReturnThis(), select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(), like: vi.fn().mockReturnThis(), order: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValueOnce({ data: [{ round_key: key, property_id: property, created_at: "2026-10-09T01:00:00Z" }] })
        .mockImplementation((limit: number) => ({ data: rows.slice(0, limit), count, error })),
    };
    const view = await readMaintenanceRound(client as unknown as Parameters<typeof readMaintenanceRound>[0], "org", "Ronda");
    expect(client.eq.mock.calls).toEqual([["org_id","org"],["org_id","org"],["property_id",property],["round_key",key]]);
    return view;
  }

  it("keeps later pending work and failures after the first twelve checks", async () => {
    const rows = Array.from({length: 21}, (_, i) => check(i + 1));
    rows[0].result_status = "fail";
    rows[0].closure_ready = true;
    rows[1].result_status = null;
    const view = await read(rows);
    expect(view?.items).toHaveLength(21);
    expect(view?.items[20].title).toBe("Control 21");
    expect(view?.items[0].meta).toContain("Falló");
    expect(view?.items[0].detail).toBeUndefined();
    expect(view?.items[1].meta).toContain("por verificar");
    expect(view?.coverage).toContain("8 de octubre de 2026");
    expect(view?.coverage).toContain("21 de 21");
    expect(view?.coverage).toContain("Pendientes visibles: 19");
  });

  it("distinguishes partial, unknown and empty coverage", async () => {
    const rows = Array.from({length: 201}, (_, i) => check(i));
    expect((await read(rows))?.coverage).toContain("200 de 201 controles · lectura parcial");
    expect((await read([check(0)], null))?.coverage).toContain("total desconocido");
    expect((await read([]))?.coverage).toContain("Sin controles visibles");
  });

  it("rejects duplicate identities, count drift and failed reads", async () => {
    expect(await read([check(1), check(1)])).toBeNull();
    expect(await read([check(1)], 0)).toBeNull();
    expect(await read([check(1)], 1, true)).toBeNull();
  });
});


it.each([
  [7,"2026-12-31T10:00:00Z",true,true],
  [3,"2027-01-01T10:00:00Z",true,false],
  [2,"2026-11-30T10:00:00Z",true,false],
  [1,null,true,false],
  [0,null,true,undefined],
  [null,null,false,undefined],
] as const)("reads count %s and latest %s in a single bounded probe", async (count, latest, readable, fresh) => {
  const builder = { schema:vi.fn().mockReturnThis(), from:vi.fn().mockReturnThis(),
    select:vi.fn().mockReturnThis(), eq:vi.fn().mockReturnThis(), order:vi.fn().mockReturnThis(),
    limit:vi.fn().mockResolvedValue({ count, data:count ? [{snapshot_as_of:latest}] : [], error:null }) };
  const now = vi.spyOn(Date, "now").mockReturnValue(Date.parse("2026-12-31T11:00:00Z"));
  try {
    const result = await probeLatest(builder as unknown as Parameters<typeof probeLatest>[0],
      "operations","reservations","test-org","snapshot_as_of",6);
    expect(result.readable).toBe(readable);
    expect(result.fresh).toBe(fresh);
    expect(result.rows).toBe(count ?? 0);
    expect(builder.select).toHaveBeenCalledExactlyOnceWith("id,snapshot_as_of",{count:"exact"});
    expect(builder.order).toHaveBeenCalledExactlyOnceWith("snapshot_as_of", { ascending: false, nullsFirst: false });
    expect(builder.eq).toHaveBeenCalledWith("org_id","test-org");
    expect(builder.limit).toHaveBeenCalledExactlyOnceWith(1);
  } finally { now.mockRestore(); }
});

it("uses the existing bank date index order only for the required finance date", async () => {
  const builder = {
    schema: vi.fn().mockReturnThis(), from: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockResolvedValue({ count: 32, data: [{ transaction_date: "2026-12-30" }], error: null }),
  };
  const client = builder as unknown as Parameters<typeof probeLatest>[0];
  const bank = await probeLatest(client, "finance", "bank_transactions", "test-org", "transaction_date");
  expect(bank).toMatchObject({ readable: true, rows: 32, latestAt: "2026-12-30" });
  expect(builder.eq).toHaveBeenCalledExactlyOnceWith("org_id", "test-org");
  expect(builder.order).toHaveBeenCalledExactlyOnceWith("transaction_date", { ascending: false, nullsFirst: true });
  expect(builder.limit).toHaveBeenCalledExactlyOnceWith(1);
  await probeLatest(client, "finance", "other_transactions", "test-org", "transaction_date");
  expect(builder.order).toHaveBeenLastCalledWith("transaction_date", { ascending: false, nullsFirst: false });
});

describe("arrival readiness stays scoped to one current PMS capture", () => {
  const cutoff = "2026-10-05T10:00:00Z";
  const row = { source_as_of: cutoff, observed_at: "2026-10-05T10:01:00Z", property_id: "hotel" };
  function fixture(health = { count: 1, data: [row], error: null }) {
    const query = {
      schema: vi.fn().mockReturnThis(), from: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(),
      gte: vi.fn().mockReturnThis(), lte: vi.fn().mockResolvedValue({ count: 2, error: null }),
      limit: vi.fn().mockResolvedValue(health),
    };
    return { query, read: () => probeArrivals(query as unknown as Parameters<typeof probeArrivals>[0], "org") };
  }

  beforeEach(() => {
    const clock = vi.spyOn(Date, "now").mockReturnValue(Date.parse("2026-10-05T11:00:00Z"));
    return () => { clock.mockRestore(); };
  });

  it("requires direct, fresh arrivals and counts only the matching property and cutoff at 60 min", async () => {
    const { query, read } = fixture();
    expect(await read()).toMatchObject({ fresh: true, rows: 2 });
    expect(query.eq.mock.calls.filter(([k]) => k === "org_id")).toEqual([["org_id", "org"], ["org_id", "org"]]);
    for (const [key, value] of Object.entries({
      property_id: "hotel", snapshot_as_of: cutoff, source_is_live: true,
      data_quality_status: "verified", snapshot_kind: "arrivals_departures_snapshot",
      use_as_current_state: true, safe_for_current_state: true, live_required: true, freshness_status: "fresh",
    })) expect(query.eq).toHaveBeenCalledWith(key, value);
    expect(query.gte).toHaveBeenCalledWith("last_synced_at", cutoff);
    expect(query.lte).toHaveBeenCalledWith("last_synced_at", "2026-10-05T11:00:00.000Z");
    expect(query.select).toHaveBeenLastCalledWith("id", { count: "exact", head: true });
  });

  it.each([
    { property_id: "" }, { source_as_of: "2026-10-05T09:59:59.999Z" },
    { source_as_of: "2026-10-05T10:00:00" }, { source_as_of: "2026-02-30T10:00:00Z" },
    { observed_at: "2026-10-05T11:00:01Z" }, { observed_at: "2026-10-05T09:59:59Z" },
  ])("skips the reservation query for unreliable provenance %j", async (patch) => {
    const { query, read } = fixture({ count: 1, data: [{ ...row, ...patch }], error: null });
    expect((await read()).readable).toBe(false);
    expect(query.from).toHaveBeenCalledTimes(1);
  });

  it("does not pick an arbitrary property or let a failing PMS abort other probes", async () => {
    const multiple = fixture({ count: 2, data: [row], error: null });
    expect((await multiple.read()).readable).toBe(false);
    expect(multiple.query.from).toHaveBeenCalledTimes(1);
    const failed = fixture();
    failed.query.lte.mockRejectedValueOnce(new Error("offline"));
    expect((await failed.read()).readable).toBe(false);
  });
});
