import { afterEach, expect, it, vi } from "vitest";
import LoginPage from "./page";

afterEach(() => { vi.unstubAllEnvs(); });

it.each([
  [undefined, "/my-toro"],
  ["/portal?tab=reports", "/portal?tab=reports"],
  [["/portal?tab=people", "/brain"], "/portal?tab=people"],
  ["https://example.invalid", "/my-toro"],
  ["/api/auth/login", "/my-toro"],
] as const)("preserves the safe DreamTeam destination for %s", async (raw, expected) => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "portal");
  const next = typeof raw === "string" || raw === undefined ? raw : [...raw];
  const page = await LoginPage({ searchParams: Promise.resolve({ next }) });
  expect(page.props).toMatchObject({ dreamTeamAccess: true, nextPath: expected });
});

it("preserves the internal work account and its own local destination", async () => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "internal");
  const page = await LoginPage({ searchParams: Promise.resolve({ next: "/dashboard" }) });
  expect(page.props).toMatchObject({ dreamTeamAccess: false, nextPath: "/dashboard" });
});
