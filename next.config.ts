import type { NextConfig } from "next";

const receptionPreview = process.env.VERCEL_ENV === "preview" &&
  process.env.TORO_V18_PREVIEW_BUILD === "true";
const nextConfig: NextConfig = {
  ...(receptionPreview ? {env:{TORO_LOGIN_PROVIDER:"supabase",TORO_PORTAL_V18_ENABLED:"true",TORO_BRAIN_CANONICAL_READ_ENABLED:"true",TORO_PORTAL_READ_TRANSPORT:"rpc_v1",TORO_PORTAL_BRAIN_ORG_TASKS_ENABLED:"true"}}:{}),
  // Preserve /_next/data paths so the public perimeter can reject them before routing.
  skipProxyUrlNormalize: true,
  // The production build may omit the deployment ID; its Git SHA is stable
  // across that release and still separates assets from earlier revisions.
  deploymentId: process.env.VERCEL_DEPLOYMENT_ID || process.env.VERCEL_GIT_COMMIT_SHA,
};

export default nextConfig;
