import { describe, expect, it } from "vitest";
import { portalQuickSearch } from "./portal-quick-search";
const items = ["Recepción hotel", "Dinero", "Operación Kross", "Equipo"];
const label = (item: string) => item;
describe("portal quick search", () => {
  it("ignores case and accents", () => expect(portalQuickSearch(items, "RECEPCION", label)).toEqual([items[0]]));
  it("matches all words regardless of order", () => expect(portalQuickSearch(items, "kross operacion", label)).toEqual([items[2]]));
  it("returns no results for blank queries", () => expect(portalQuickSearch(items, "  ", label)).toEqual([]));
  it("never introduces items outside supplied scope", () => expect(portalQuickSearch(["Equipo"], "dinero", label)).toEqual([]));
  it("bounds results", () => expect(portalQuickSearch(["a1", "a2", "a3"], "a", label, 2)).toEqual(["a1", "a2"]));
  it("rejects invalid limits", () => expect(portalQuickSearch(items, "e", label, -1)).toEqual([]));
});
