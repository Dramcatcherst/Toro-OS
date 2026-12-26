import { describe, expect, it, vi } from "vitest";

import { safeNextPath } from "./safe-next";

describe("safeNextPath", () => {
  it.each(["/login", "/login?next=/portal", "/login#help", "/%6cogin"])("does not return a signed-in user to the access document: %s", path => {
    expect(safeNextPath(path, { portalOnly: true })).toBe("/my-toro");
    expect(safeNextPath(path)).toBe("/my-toro");
  });

  it("defaults to the personalized My TORO surface and accepts internal paths", () => {
    expect(safeNextPath(undefined)).toBe("/my-toro");
    expect(safeNextPath("/brain")).toBe("/brain");
    expect(safeNextPath("/brain?mode=focus")).toBe("/brain?mode=focus");
  });

  it("rejects protocol-relative and external destinations", () => {
    expect(safeNextPath("//example.com")).toBe("/my-toro");
    expect(safeNextPath("https://example.com")).toBe("/my-toro");
    expect(safeNextPath(null)).toBe("/my-toro");
  });

  it.each(["/\\example.com", "/\\\\example.com", "/%5cexample.com", "/%2f%2fexample.com", "/portal\n", "/portal\r", "/portal\t", "/portal\u0000", "/portal\u007f", "/portal?x=%0a", "/%ZZ", "https://toro.invalid/portal"])("rejects separator/control/origin bypass %j", value => {
    expect(safeNextPath(value)).toBe("/my-toro");
  });

  it("retains the exact safe internal route, query and fragment", () => {
    expect(safeNextPath("/portal")).toBe("/portal");
    expect(safeNextPath("/my-toro?focus=projects.status#focus-heading")).toBe("/my-toro?focus=projects.status#focus-heading");
    expect(safeNextPath("/my-toro?search=legal%20finanzas")).toBe("/my-toro?search=legal%20finanzas");
  });

  it("falls back for oversized navigation without turning valid credentials into an error", () => {
    expect(safeNextPath(`/my-toro?search=${"a".repeat(300)}`)).toBe("/my-toro");
  });

  it.each(["/settings", "/api/auth/login", "/my-toro/private", "/%70ortal"])("does not send a Portal login to unavailable route %s", path => {
    expect(safeNextPath(path, { portalOnly: true })).toBe("/my-toro");
  });

  it.each(["/", "/portal", "/brain", "/booking-assist", "/my-toro/herramientas?search=caja#equipo"])("preserves permitted Portal destination %s", path => {
    expect(safeNextPath(path, { portalOnly: true })).toBe(path);
  });

  it("preserves existing internal-only destinations outside the published Portal", () => {
    expect(safeNextPath("/onboarding?step=profile")).toBe("/onboarding?step=profile");
  });
});

describe("V18 route selection is not permission", () => {
  it.each(["/portal-v18", "/portal-v18/reservas", "/portal-v18/herramientas", "/portal-v18/projects", "/portal-v18/mi-horario?from=2026-12-25&to=2026-12-31"])(
    "keeps exact browser navigation %s but enforces the server gate", path => {
      vi.stubEnv("TORO_PORTAL_V18_ENABLED", undefined);
      try {
        expect(safeNextPath(path, {portalOnly:true,browserNavigation:true})).toBe(path);
        expect(safeNextPath(path, {portalOnly:true})).toBe("/my-toro");
        vi.stubEnv("TORO_PORTAL_V18_ENABLED", "true");
        expect(safeNextPath(path, {portalOnly:true})).toBe(path);
      } finally { vi.unstubAllEnvs(); }
    }
  );
  it.each(["/portal-v18/private", "/portal-v18/projects/extra", "/portal-v18/%70rojects",
    "/portal-v18%2fprojects", "/api/brain/context", "//external.invalid/portal-v18/projects"])(
    "does not widen client route syntax: %s", path => {
      expect(safeNextPath(path, {portalOnly:true,browserNavigation:true})).toBe("/my-toro");
    }
  );
});
