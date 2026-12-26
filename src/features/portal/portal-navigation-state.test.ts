import { describe, expect, it } from "vitest";
import { portalVisibleAgents, portalAvailableViews, portalViewHref, resolvePortalView, portalSectionForView, portalSectionDestination, type PortalView } from "./portal-navigation-state";

const hotel = portalAvailableViews(true);
const restricted = portalAvailableViews(false);

it.each([
  ["today", "today"], ["operations", "work"], ["communication", "work"],
  ["money", "manage"], ["people", "manage"], ["reports", "manage"], ["tools", "manage"], ["modules", "manage"],
] as const)("opens %s inside the %s section without another query state", (view, section) => {
  expect(portalSectionForView(view)).toBe(section);
});

it("chooses a section destination from the permitted views without granting an unavailable one", () => {
  expect(portalSectionDestination("work", new Set(["today", "communication"]), "contributor")).toBe("communication");
  expect(portalSectionDestination("manage", new Set(["today", "people"]), "contributor")).toBe("people");
  expect(portalSectionDestination("manage", new Set(["today", "reports"]), "management")).toBe("reports");
  expect(portalSectionDestination("manage", new Set(["today"]), "management")).toBe("today");
});

describe("resolvePortalView", () => {
  it.each([
    ["home", "today"], ["operations", "operations"], ["money", "money"], ["people", "people"],
    ["growth", "communication"], ["tools", "tools"], ["reports", "reports"], ["modules", "modules"],
  ] as const)("keeps tab=%s working as %s", (tab, expected) => {
    expect(resolvePortalView({ tab }, hotel)).toBe(expected);
  });

  it("gives one recognized view priority over tab", () => {
    expect(resolvePortalView({ view: "money", tab: "operations" }, hotel)).toBe("money");
    expect(resolvePortalView({ view: "growth", tab: "tools" }, new Set<PortalView>(["today", "growth", "tools"]))).toBe("growth");
  });

  it("uses a valid tab only when view is absent or malformed", () => {
    expect(resolvePortalView({ view: ["money", "tools"], tab: "operations" }, hotel)).toBe("operations");
    expect(resolvePortalView({ view: ["money"], tab: "tools" }, hotel)).toBe("tools");
    expect(resolvePortalView({ view: "misspelling", tab: ["money", "tools"] }, hotel)).toBe("today");
    expect(resolvePortalView({ view: "MONEY" }, hotel)).toBe("today");
  });

  it("returns to Today for a recognized but unavailable destination", () => {
    expect(resolvePortalView({ view: "operations", tab: "money" }, restricted)).toBe("today");
    expect(resolvePortalView({ tab: "operations" }, restricted)).toBe("today");
    expect(resolvePortalView({ view: "plan", tab: "modules" }, hotel)).toBe("today");
    const query = { focus: "operations", tab: "HOMe" };
    expect(resolvePortalView(query, hotel)).toBe("today");
  });
});

describe("portalViewHref", () => {
  it("preserves unrelated query and hash without carrying the explicit booking check to the next view", () => {
    const current = new URL("https://toro.invalid/portal?tab=operations&view=reports&view=money&checkBooking=1&source=guide#detail");
    expect(portalViewHref(current, "tools")).toBe("/portal?view=tools&source=guide#detail");
    expect(current.searchParams.getAll("view")).toEqual(["reports", "money"]);
  });
});

 it("clears report search parameters when leaving reports", () => {
  const current = new URL("https://toro.invalid/portal?view=reports&knowledgeQuery=private&knowledgeProperty=p&knowledgeKey=k&source=guide");
  expect(portalViewHref(current, "people")).toBe("/portal?view=people&source=guide");
  expect(current.searchParams.get("knowledgeQuery")).toBe("private");
});
it("preserves report search parameters when staying in reports", () => {
  const current = new URL("https://toro.invalid/portal?view=reports&knowledgeQuery=policy");
  expect(portalViewHref(current, "reports")).toBe("/portal?view=reports&knowledgeQuery=policy");
});

it("shows six unique agents for authorized management views", () => {
  const agents = portalVisibleAgents(hotel, "management");
  expect(agents.map(a => a.name)).toEqual(["TORO", "TERE", "RICO", "FIONA", "SKY", "SOBRESITO", "LAIKA"]);
  expect(new Set(agents.map(a => a.view)).size).toBe(6);
});
it("does not grant restricted agent destinations or management shortcuts to contributors", () => {
  expect(portalVisibleAgents(new Set<PortalView>(["money"]), "management").map(a => a.name)).toEqual(["FIONA"]);
  expect(portalVisibleAgents(hotel, "contributor")).toEqual([]);
  expect(portalVisibleAgents(new Set<PortalView>(), "management")).toEqual([]);
});
