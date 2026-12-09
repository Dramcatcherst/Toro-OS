import { describe, expect, it } from "vitest";
import { portalAvailableViews, portalViewHref, resolvePortalView, type PortalView } from "./portal-navigation-state";

const hotel = portalAvailableViews(true);
const restricted = portalAvailableViews(false);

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
