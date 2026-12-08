/** Deployment identity comes from the host; local and unlabelled builds omit this line. */
export function PortalEdition() {
  const environment = process.env.VERCEL_ENV;
  const commit = process.env.VERCEL_GIT_COMMIT_SHA;
  if (!commit || !/^[a-f0-9]{40}$/i.test(commit) || (environment !== "production" && environment !== "preview")) return null;
  return <small>{environment === "production" ? "Producción" : "Vista previa"} · Versión <code>{commit.slice(0, 8)}</code></small>;
}
