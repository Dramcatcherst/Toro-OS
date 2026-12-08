import type { NextConfig } from "next";
import { tourDatabaseTarget } from "./src/lib/tour-database-target";

// Give the release owner a deployment-specific check without logging configuration values.
if (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_GIT_COMMIT_REF === "codex/portal-mi-jornada") {
  console.info("Portal · destino Supabase:", tourDatabaseTarget(process.env.NEXT_PUBLIC_SUPABASE_URL));
}

const nextConfig: NextConfig = {
  // Preserve /_next/data paths so the public perimeter can reject them before routing.
  skipProxyUrlNormalize: true,
};

export default nextConfig;
