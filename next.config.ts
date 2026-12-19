import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Preserve /_next/data paths so the public perimeter can reject them before routing.
  skipProxyUrlNormalize: true,
  // The production build may omit the deployment ID; its Git SHA is stable
  // across that release and still separates assets from earlier revisions.
  deploymentId: process.env.VERCEL_DEPLOYMENT_ID || process.env.VERCEL_GIT_COMMIT_SHA,
};

export default nextConfig;
