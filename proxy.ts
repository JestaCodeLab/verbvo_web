import { type NextRequest, NextResponse } from "next/server";
import { DEFAULT_LANG, isLang, LANG_COOKIE } from "@/lib/i18n";

/**
 * English lives at the plain URLs (/pricing) and is served from the /en route; French and Spanish are /fr/… and /es/….
 * - A visitor who types /en/pricing is sent to /pricing, so there is one address per page (and English is remembered).
 * - A visitor who chose French or Spanish earlier (the language cookie) and opens a plain address is sent to their
 *   language. Search engines and first-time visitors have no cookie, so they see English at the plain addresses.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const url = request.nextUrl.clone();

  if (pathname === "/en" || pathname.startsWith("/en/")) {
    url.pathname = pathname.slice(3) || "/";
    const response = NextResponse.redirect(url, 308);
    response.cookies.set(LANG_COOKIE, DEFAULT_LANG, { path: "/", maxAge: 31536000, sameSite: "lax" });
    return response;
  }

  const chosen = request.cookies.get(LANG_COOKIE)?.value ?? "";
  if (isLang(chosen) && chosen !== DEFAULT_LANG) {
    url.pathname = `/${chosen}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url, 307);
  }

  url.pathname = pathname === "/" ? "/en" : `/en${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: [
    "/",
    "/en",
    "/en/:path*",
    "/features",
    "/pricing",
    "/wordpress",
    "/developers",
    "/contact",
    "/terms",
    "/privacy",
    "/login",
    "/login/verify",
    "/signup",
    "/signup/verify",
    "/forgot-password",
    "/reset-password",
  ],
};
