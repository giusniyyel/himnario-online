const trackingParams = ["from", "q", "modo", "pagina"] as const;
const collectionPathPattern = /^\/coleccion\/(normal|special)(?:\/(\d+))?$/;

export function getHymnCanonicalPath(pathname: string, searchParams: URLSearchParams) {
  if (!pathname.startsWith("/himno/")) {
    return null;
  }

  const hasTrackingParam = trackingParams.some((param) => searchParams.has(param));

  return hasTrackingParam ? pathname : null;
}

export function getCollectionCanonicalPath(pathname: string, searchParams: URLSearchParams) {
  const match = pathname.match(collectionPathPattern);

  if (!match) {
    return null;
  }

  const collection = match[1];
  const pathPage = match[2];
  const queryPage = searchParams.get("pagina");

  if (queryPage !== null) {
    const parsed = parsePositivePage(queryPage);

    if (parsed === null || parsed === 1) {
      return `/coleccion/${collection}`;
    }

    return `/coleccion/${collection}/${parsed}`;
  }

  if (pathPage === "1") {
    return `/coleccion/${collection}`;
  }

  return null;
}

export function getCanonicalRedirectPath(pathname: string, searchParams: URLSearchParams) {
  return getHymnCanonicalPath(pathname, searchParams) ?? getCollectionCanonicalPath(pathname, searchParams);
}

function parsePositivePage(raw: string) {
  if (!/^[1-9]\d*$/.test(raw)) {
    return null;
  }

  return Number(raw);
}
