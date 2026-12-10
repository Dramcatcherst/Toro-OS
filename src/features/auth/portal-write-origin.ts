/** Next can use its listening hostname in the proxy URL and the incoming host in the handler. */
export function isSameOriginPortalWrite(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const url = new URL(request.url);
  const host = request.headers.get("host") ?? url.host;
  const site = request.headers.get("sec-fetch-site");
  return origin === `${url.protocol}//${host}` && (site === null || site === "same-origin");
}
