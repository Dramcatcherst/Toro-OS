import { LoginPanel } from "@/features/auth/login-panel";
import { safeNextPath } from "@/features/auth/safe-next";
import { isPortalDeployment } from "@/lib/server/public-demo";

export const metadata = { title: "Ingreso a tu cuenta" };

export default async function LoginPage({ searchParams }: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  const dreamTeamAccess = isPortalDeployment();
  const nextPath = safeNextPath(Array.isArray(next) ? next[0] : next, { portalOnly: dreamTeamAccess });
  return <LoginPanel dreamTeamAccess={dreamTeamAccess} nextPath={nextPath} />;
}
