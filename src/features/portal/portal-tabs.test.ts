import { describe, expect, it } from "vitest";
import { initialPortalTab, portalTabPath } from "./portal-tabs";

describe("destinos del Portal", () => {
  it("conserva las secciones comunes e impide una lectura de correo u operación sin acceso", () => {
    for (const tab of ["home", "plan", "money", "people", "growth", "reports", "tools", "modules"]) {
      expect(initialPortalTab(tab, false, false)).toBe(tab);
    }
    expect(initialPortalTab("mail", true, false)).toBe("home");
    expect(initialPortalTab("mail", false, true)).toBe("mail");
    expect(initialPortalTab("operations", false, true)).toBe("home");
    expect(initialPortalTab("operations", true)).toBe("operations");
    expect(initialPortalTab("experiences", true)).toBe("home");
    expect(portalTabPath(initialPortalTab("experiences", false, false, true))).toBe("/portal?tab=experiences");
  });
  it("produce enlaces que funcionan al volver, sin arrastrar texto de consultas", () => {
    for (const raw of ["https://example.test", "../reports", "mail?body=subject", ["reports", "reports"]]) {
      expect(portalTabPath(initialPortalTab(raw, true, true))).toBe("/portal");
    }
    expect(portalTabPath(initialPortalTab("reports", false))).toBe("/portal?tab=reports");
  });
});
