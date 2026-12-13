import { expect, it } from "vitest";
import { authorizedContext } from "@/features/tools/fixtures.test-utils";
import type { ToroRealMenuView } from "@/features/menu/server";
import { hasPortalOrganizationContext, resolvePortalModules, resolvePortalNavigation } from "./model";

export function portalFixture(): ToroRealMenuView {
  return { context: authorizedContext(), preferredDisplayName: "Synthetic QA", menu: null,
    sourceReadiness: null, profileSummary: [], capabilityNotes: {}, capabilityAlternatives: {},
    focusableCapabilities: [], availableSubmenus: {}, focus: null, state: "resolved" };
}

it("projects the server's contributor experience without financial views or raw identity", () => {
  const view = portalFixture(); view.context.membership!.roles = ["EMPLEADO"];
  const navigation = resolvePortalNavigation(view);
  expect(navigation).toEqual({experience:"contributor", views:["today", "communication", "people"]});
  expect(JSON.stringify(navigation)).not.toContain(view.context.userId);
  expect(JSON.stringify(navigation)).not.toContain(view.context.orgId!);
});

it("preserves management navigation while leaving data authority in the existing readers", () => {
  const navigation = resolvePortalNavigation(portalFixture());
  expect(navigation.experience).toBe("management");
  expect(navigation.views).toContain("money");
  expect(navigation.views).toContain("operations");
});

it("projects no destination when an organization context cannot be verified", () => {
  const view = portalFixture(); view.context.membership!.status = "suspended";
  expect(resolvePortalNavigation(view).views).toEqual([]);
});

it.each(["inactive", "other_membership", "unresolved", "personal", "choice"])("never offers domain routes for %s context", reason => {
  const view = portalFixture();
  if (reason === "inactive") view.context.membership!.status = "suspended";
  if (reason === "other_membership") view.context.membership!.orgId = "another-org";
  if (reason === "unresolved") view.context.canUseOrganizationData = false;
  if (reason === "personal") view.context.mode = "personal";
  if (reason === "choice") view.context.requiresContextChoice = true;
  expect(hasPortalOrganizationContext(view.context)).toBe(false);
  expect(resolvePortalModules(view)).toEqual([]);
});

it("does not turn a profile selection failure into a usable Portal", () => {
  const view = portalFixture(); view.state = "no_menu";
  expect(resolvePortalModules(view)).toEqual([]);
  expect(hasPortalOrganizationContext(null)).toBe(false);
});

it("offers financial priorities and the People module without upgrading financial or staff consultation capabilities", () => {
  const modules = resolvePortalModules(portalFixture());
  expect(modules).toHaveLength(12);
  expect(modules[5].href).toBe("/my-toro/herramientas");
  expect(modules[2].href).toBe("/my-toro#owner-attention-heading");
  expect(modules[2].note).toContain("no confirma pagos ni conciliación");
  expect(modules[6].href).toBe("/portal?tab=people");
  expect(modules[6].note).toContain("consultas de personal dentro de TORO siguen en preparación");
  expect(modules[6].consultation).toBeUndefined();
  expect(modules[0].note).toContain("demostración");
});

it.each(["BLOCKED", "READY", "REQUEST_ACCESS"] as const)("never upgrades %s to a readable project route", state => {
  const view = portalFixture();
  view.menu = { profileId: "manager", selectionReason: "synthetic", hiddenCapabilityCount: 0,
    items: [{ index: 1, key: "projects", label: "Projects", emoji: "", aliases: [], capability: "projects.status", state }] };
  view.focusableCapabilities = ["projects.status"];
  expect(resolvePortalModules(view)[10].href).toBeNull();
});

it("requires both source readiness and a permitted focus before offering a consultation", () => {
  const view = portalFixture();
  view.menu = { profileId: "manager", selectionReason: "synthetic", hiddenCapabilityCount: 0,
    items: [{ index: 1, key: "projects", label: "Projects", emoji: "", aliases: [], capability: "projects.status", state: "READ_ONLY" }] };
  expect(resolvePortalModules(view)[10].href).toBeNull();
  view.focusableCapabilities = ["projects.status"];
  expect(resolvePortalModules(view)[10].href).toBe("/my-toro?focus=projects.status#focus-heading");
});

it("keeps hotel access out of another organization and attention scoped to the active membership", () => {
  const view = portalFixture();
  view.context.orgId = "another-org"; view.context.membership!.orgId = "another-org";
  expect(resolvePortalModules(view)[5].href).toBeNull();
  expect(resolvePortalModules(view)[1].href).toBe("/my-toro#owner-attention-heading");
});

it("prefers a permitted finance consultation to the partial priorities fallback", () => {
  const view = portalFixture();
  view.menu = { profileId: "manager", selectionReason: "synthetic", hiddenCapabilityCount: 0,
    items: [{ index: 1, key: "finance", label: "Finance", emoji: "", aliases: [], capability: "finance.obligations", state: "READ_ONLY" }] };
  view.focusableCapabilities = ["finance.obligations"];
  expect(resolvePortalModules(view)[2].href).toBe("/my-toro?focus=finance.obligations#focus-heading");
});

it("does not offer owner attention to an auditor through the Dinero fallback", () => {
  const view = portalFixture(); view.context.membership!.roles = ["AUDITOR"];
  expect(resolvePortalModules(view)[2].href).toBeNull();
  expect(resolvePortalModules(view)[6].href).toBe("/portal?tab=people");
});

it.each(["EMPLEADO", "RRHH"] as const)("offers %s the existing People hub without granting a staff consultation", role => {
  const view = portalFixture(); view.context.membership!.roles = [role];
  expect(resolvePortalModules(view)[6]).toMatchObject({ href: "/portal?tab=people", action: "Abrir Personas" });
  expect(resolvePortalModules(view)[6].consultation).toBeUndefined();
  expect(view.context.membership!.roles).toEqual([role]);
  expect(view.focusableCapabilities).toEqual([]);
});

it("keeps a People consultation behind both existing source and focus gates inside its module", () => {
  const view = portalFixture();
  view.menu = { profileId: "worker", selectionReason: "synthetic", hiddenCapabilityCount: 0,
    items: [{ index: 1, key: "schedule", label: "Mi horario", emoji: "", aliases: [], capability: "people.my_schedule", state: "READ_ONLY" }] };
  expect(resolvePortalModules(view)[6].consultation).toBeUndefined();
  view.focusableCapabilities = ["people.my_schedule"];
  expect(resolvePortalModules(view)[6]).toMatchObject({ href: "/portal?tab=people",
    consultation: { href: "/my-toro?focus=people.my_schedule#focus-heading", label: "Mi horario" } });
  view.menu.items[0].state = "BLOCKED";
  expect(resolvePortalModules(view)[6].consultation).toBeUndefined();
});
