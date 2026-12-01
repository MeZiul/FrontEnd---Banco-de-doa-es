// Cookie-based mutations require a browser request from this exact origin.
// Next can normalize request.url to localhost; Host preserves the browser origin.
export function ehMesmaOrigem(request: Request): boolean {
  const origem = request.headers.get("origin");
  if (!origem || !URL.canParse(origem)) return false;
  const url = new URL(origem);
  const protocolo =
    request.headers.get("x-forwarded-proto") === "https"
      ? "https:"
      : new URL(request.url).protocol;
  return url.host === request.headers.get("host") && url.protocol === protocolo;
}
