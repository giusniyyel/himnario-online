import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getCanonicalRedirectPath } from "@/lib/hymns/canonical-redirect";

export function proxy(request: NextRequest) {
  const canonicalPath = getCanonicalRedirectPath(request.nextUrl.pathname, request.nextUrl.searchParams);

  if (!canonicalPath) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.pathname = canonicalPath;
  url.search = "";

  return NextResponse.redirect(url, 301);
}

export const config = {
  matcher: ["/himno/:path*", "/coleccion/:path*"]
};
