import { type NextRequest, NextResponse } from "next/server";

/**
 * English lives at the plain URLs (/pricing) and is served from the /en route; French and Spanish are /fr/… and /es/….
 * A visitor who types /en/pricing is sent to /pricing so there is one address per page.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/en" || pathname.startsWith("/en/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }
  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? "/en" : `/en${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/", "/en", "/en/:path*", "/features", "/pricing", "/wordpress", "/developers", "/contact"],
};
