const trackingParams = ["from", "q", "modo", "pagina"] as const;

export function getHymnCanonicalPath(pathname: string, searchParams: URLSearchParams) {
  if (!pathname.startsWith("/himno/")) {
    return null;
  }

  const hasTrackingParam = trackingParams.some((param) => searchParams.has(param));

  return hasTrackingParam ? pathname : null;
}
