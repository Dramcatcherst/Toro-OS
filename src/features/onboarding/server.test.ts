import { beforeEach, describe, expect, it, vi } from "vitest";
import onboardingManifest from "../../../data/toro_onboarding_journeys_v2.json";

const {
  resolveToroContextMock,
  createServerSupabaseClientMock,
  resolveCurrentToroReadOnlyMenuMock,
} = vi.hoisted(() => ({
  resolveToroContextMock: vi.fn(),
  createServerSupabaseClientMock: vi.fn(),
  resolveCurrentToroReadOnlyMenuMock: vi.fn(),
}));

vi.mock("@/features/context/resolver", () => ({
  resolveToroContext: resolveToroContextMock,
}));

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: createServerSupabaseClientMock,
}));

vi.mock("@/features/menu/server", () => ({
  resolveCurrentToroReadOnlyMenu: resolveCurrentToroReadOnlyMenuMock,
}));

import { resolveCurrentOnboarding } from "./server";

describe("resolveCurrentOnboarding", () => {
  beforeEach(() => {
    resolveToroContextMock.mockReset();
    createServerSupabaseClientMock.mockReset();
    resolveCurrentToroReadOnlyMenuMock.mockReset();
  });

  it("selects the reception journey from canonical position context", async () => {
    resolveToroContextMock.mockResolvedValue({
      userId: "user-1",
      email: "camila@example.invalid",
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

    createServerSupabaseClientMock.mockResolvedValue({
      from: vi.fn(() => {
        const query = {
          select: vi.fn(),
          eq: vi.fn(),
          limit: vi.fn(),
        };
        query.select.mockReturnValue(query);
        query.eq.mockReturnValue(query);
        query.limit.mockResolvedValue({
          data: [{ name: "Dreamcatcher Hotel" }],
          error: null,
        });
        return query;
      }),
    });

    resolveCurrentToroReadOnlyMenuMock.mockResolvedValue({
      state: "resolved",
      context: {
        userId: "user-1",
        orgId: "org-1",
        mode: "organization",
        membership: { orgId: "org-1", status: "active" },
        canUseOrganizationData: true,
      },
      menu: {
        profileId: "reception",
        selectionReason: "position_code:reception",
        hiddenCapabilityCount: 0,
        items: [
          {
            index: 1,
            key: "rooms_villas",
            emoji: "🛏️",
            label: "Habitaciones y villas",
            aliases: ["habitaciones", "villas"],
            capability: "catalog.rooms_villas",
            state: "READ_ONLY",
          },
          {
            index: 2,
            key: "experiences",
            emoji: "✨",
            label: "Experiencias",
            aliases: ["experiencias", "tours"],
            capability: "catalog.experiences",
            state: "READ_ONLY",
          },
          {
            index: 3,
            key: "arrivals",
            emoji: "🛎️",
            label: "Llegadas y salidas",
            aliases: ["llegadas"],
            capability: "guest.arrivals_departures",
            state: "BLOCKED",
          },
        ],
      },
      focusableCapabilities: [
        "catalog.rooms_villas",
        "catalog.experiences",
      ],
    });

    const view = await resolveCurrentOnboarding();

    expect(view?.state).toBe("resolved");
    expect(view?.firstName).toBe("Camila");
    expect(view?.businessName).toBe("Dreamcatcher Hotel");
    expect(view?.profileId).toBe("reception");
    expect(view?.journey?.key).toBe("reception");
    expect(view?.journey?.steps[0]?.choices?.map((choice) => choice.label)).toEqual([
      "Habitaciones y villas",
      "Experiencias",
    ]);
    expect(view?.firstValueTargets).toEqual([
      {
        key: "rooms_villas",
        capability: "catalog.rooms_villas",
        label: "Habitaciones y villas",
        href: "/my-toro?focus=catalog.rooms_villas",
      },
      {
        key: "experiences",
        capability: "catalog.experiences",
        label: "Experiencias",
        href: "/my-toro?focus=catalog.experiences",
      },
    ]);
  });

  it.each([
    { businessName: "Servicios de prueba", orgId: "org-services" },
    { businessName: "Tienda de prueba", orgId: "org-retail" },
  ])("offers a general welcome when $businessName has no connected menu", async ({ businessName, orgId }) => {
    resolveToroContextMock.mockResolvedValue({
      mode: "organization",
      orgId,
      displayName: "Gerencia",
      membership: { orgId, roles: ["GERENCIA"], status: "active" },
      canUseOrganizationData: true,
      requiresContextChoice: false,
    });
    const query = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue({ data: [{ name: businessName }] }),
    };
    createServerSupabaseClientMock.mockResolvedValue({ from: () => query });
    resolveCurrentToroReadOnlyMenuMock.mockResolvedValue(null);

    const view = await resolveCurrentOnboarding();

    expect(query.eq).toHaveBeenCalledWith("id", orgId);
    expect(view?.businessName).toBe(businessName);
    expect(view?.journey?.key).toBe("manager_lead");
    expect(view?.journey?.steps[0].choices?.map(({ label }) => label)).toEqual(["Prioridades de hoy", "Equipo", "Pendientes"]);
    expect(view?.firstValueTargets).toEqual([]);
  });

  it.each([
    { scenario: "another organization", change: { orgId: "org-other" } },
    { scenario: "another user", change: { userId: "user-other" } },
    { scenario: "personal mode", change: { mode: "personal" } },
    { scenario: "revoked access", change: { canUseOrganizationData: false } },
    { scenario: "suspended membership", change: { membership: { orgId: "org-1", status: "suspended" } } },
    { scenario: "another membership organization", change: { membership: { orgId: "org-other", status: "active" } } },
  ])("keeps welcome choices when the later menu resolves $scenario", async ({ change }) => {
    const context = {
      userId: "user-1",
      displayName: "Gerencia",
      orgId: "org-1",
      mode: "organization",
      membership: { orgId: "org-1", roles: ["GERENCIA"], status: "active" },
      canUseOrganizationData: true,
      requiresContextChoice: false,
    };
    resolveToroContextMock.mockResolvedValue(context);
    const query = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue({ data: [{ name: "Servicios de prueba" }] }),
    };
    createServerSupabaseClientMock.mockResolvedValue({ from: () => query });
    resolveCurrentToroReadOnlyMenuMock.mockResolvedValue({
      state: "resolved",
      context: { ...context, ...change },
      menu: { items: [{ key: "foreign", label: "Contenido ajeno", capability: "executive.brief", state: "READ_ONLY" }] },
      focusableCapabilities: ["executive.brief"],
    });

    const view = await resolveCurrentOnboarding();

    expect(view?.journey?.steps[0].choices?.map(({ label }) => label)).toEqual(["Prioridades de hoy", "Equipo", "Pendientes"]);
    expect(view?.firstValueTargets).toEqual([]);
    expect(view?.businessName).toBe("Servicios de prueba");
  });

  it("requires context choice instead of selecting among multiple organizations", async () => {
    resolveToroContextMock.mockResolvedValue({
      userId: "user-1",
      email: "owner@example.invalid",
      displayName: "Owner QA",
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

    const view = await resolveCurrentOnboarding();

    expect(view?.state).toBe("context_choice_required");
    expect(view?.journey).toBeNull();
    expect(createServerSupabaseClientMock).not.toHaveBeenCalled();
    expect(resolveCurrentToroReadOnlyMenuMock).not.toHaveBeenCalled();
  });

  it("returns null when identity context is unresolved", async () => {
    resolveToroContextMock.mockResolvedValue(null);
    await expect(resolveCurrentOnboarding()).resolves.toBeNull();
  });

  it("keeps a role with no configured steps pending rather than opening an already-completed guide", async () => {
    const source = onboardingManifest.journeys.reception;
    const original = source.steps;
    source.steps = [];
    try {
      resolveToroContextMock.mockResolvedValue({
        userId: "user-qa", displayName: "Recepción QA", mode: "organization", orgId: "org-qa",
        membership: { orgId: "org-qa", roles: ["EMPLEADO"], status: "active", positionCode: "RECEPTION" },
        canUseOrganizationData: true, requiresContextChoice: false,
      });
      const query = {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue({ data: [{ name: "Hotel QA" }] }),
      };
      createServerSupabaseClientMock.mockResolvedValue({ from: () => query });
      resolveCurrentToroReadOnlyMenuMock.mockResolvedValue(null);

      const view = await resolveCurrentOnboarding();
      expect(view?.state).toBe("resolved");
      expect(view?.profileId).toBe("reception");
      expect(view?.journey).toBeNull();
      expect(view?.firstValueTargets).toEqual([]);
    } finally {
      source.steps = original;
    }
  });
});
