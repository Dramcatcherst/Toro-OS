import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { PortalEdition } from "./portal-edition";
afterEach(() => vi.unstubAllEnvs());
it.each([["preview", "Vista previa"], ["production", "Producción"]])("labels the host's %s build", (target, label) => {
  vi.stubEnv("VERCEL_GIT_COMMIT_SHA", "a1b2c3d4".repeat(5));
  vi.stubEnv("VERCEL_ENV", target);
  const html = renderToStaticMarkup(<PortalEdition />);
  expect(html).toContain(label);
  expect(html).toContain("a1b2c3d4</code>");
});
it.each([["development", "f".repeat(40)], ["production", "invalid"]])("omits the label without a deployment receipt", (target, sha) => {
  vi.stubEnv("VERCEL_ENV", target);
  vi.stubEnv("VERCEL_GIT_COMMIT_SHA", sha);
  expect(renderToStaticMarkup(<PortalEdition />)).toBe("");
});
