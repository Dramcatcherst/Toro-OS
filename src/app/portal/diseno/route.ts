import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { isPortalDesignReviewHost } from "@/features/portal/design-review";

export const dynamic = "force-dynamic";

function sourceHash(source: string) {
  return "'sha256-" + createHash("sha256").update(source).digest("base64") + "'";
}

export async function GET(request: Request) {
  if (!isPortalDesignReviewHost(new URL(request.url).hostname)) {
    return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  const document = await readFile(join(process.cwd(), "src/features/portal/design-review.html"), "utf-8");
  const script = document.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  const style = document.match(/<style>([\s\S]*?)<\/style>/)?.[1];
  if (script === undefined || style === undefined) {
    throw new Error("Missing Portal design review resources");
  }

  return new Response(document, {
    headers: {
      "Cache-Control": "private, no-store, max-age=0",
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": [
        "default-src 'none'",
        "script-src " + sourceHash(script),
        "style-src " + sourceHash(style),
        "base-uri 'none'",
        "form-action 'none'",
        "frame-ancestors 'none'",
      ].join("; "),
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
