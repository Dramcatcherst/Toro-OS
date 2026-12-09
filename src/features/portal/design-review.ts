export const portalDesignReviewPath = "/portal/diseno";

const reviewBranch = "codex/portal-diseno-revision-20261209";
const projectPreviewHost = /^toro-pr11-preview-[a-z0-9-]+-dreamcatcher-s-projects\.vercel\.app$/;

export function isPortalDesignReviewHost(hostname: string) {
  if (process.env.VERCEL_ENV !== "preview" || process.env.VERCEL_GIT_COMMIT_REF !== reviewBranch) return false;
  const localTest = !process.env.VERCEL && (hostname === "127.0.0.1" || hostname === "localhost");
  return localTest || projectPreviewHost.test(hostname);
}
