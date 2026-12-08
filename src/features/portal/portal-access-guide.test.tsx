import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { REVIEWED_HOTEL_LINKS, type ToolLink } from "@/features/tools/directory";
import { PortalAccessGuide } from "./portal-access-guide";
import { cleanSectionPath } from "./portal-access-section-link";

const [planner, booking] = REVIEWED_HOTEL_LINKS.map(([id, label, url]) => ({ id, label, url }));
const render = (links: ToolLink[]) => renderToStaticMarkup(<PortalAccessGuide links={links} />);

describe("Portal access guide", () => {
  it("provides the existing account, sign out and request paths without asking for credentials", () => {
    const html = render([]);
    expect(html).toContain('href="/my-toro#mi-cuenta"');
    expect(html).toContain('action="/api/auth/logout"');
    for (const action of ["Solicitar acceso", "Cambiar permisos", "Recuperar mi cuenta", "Retirar un acceso"]) {
      expect(html).toContain(action);
    }
    expect(html).not.toContain('type="password"');
    expect(html).not.toContain(planner.url);
    expect(html).not.toContain(booking.url);
  });
  it("keeps private planner and integration options out of the booking-engine-only view", () => {
    const html = render([booking]);
    expect(html).toContain(`href="${booking.url}"`);
    expect(html).not.toContain(planner.url);
    expect(html).not.toContain("<option>Kross</option>");
    expect(html).not.toContain("credencial de servicio");
  });
  it("only exposes exact approved destinations supplied by the directory", () => {
    const html = render([{ ...planner, url: "https://example.org/redirect" }, { ...booking, id: "unknown" }]);
    expect(html).not.toContain("example.org");
    expect(html).not.toContain(planner.url);
    expect(html).not.toContain(booking.url);
  });
  it("offers the scoped planner and separates the human account from the integration", () => {
    const html = render([planner, booking]);
    expect(html).toContain(`href="${planner.url}"`);
    expect(html).toContain(`href="${booking.url}"`);
    expect(html).toContain("<option>Kross</option>");
    expect(html).toContain("credencial de servicio");
    expect(html).toContain('referrerPolicy="no-referrer"');
  });
});

it("copies only the permitted page or allowlisted active tab, independent of browser queries and fragments", () => {
  expect(cleanSectionPath("overview", "money")).toBe("/portal?tab=money");
  expect(cleanSectionPath("overview", "tours-and-guests")).toBe("/portal");
  expect(cleanSectionPath("overview", "money&code=sample#private")).toBe("/portal");
  expect(cleanSectionPath("overview", undefined)).toBe("/portal");
  expect(cleanSectionPath("my-toro", "plan")).toBe("/my-toro");
  expect(cleanSectionPath("tools")).toBe("/my-toro/herramientas");
  expect(cleanSectionPath("brain")).toBe("/brain");
});
