import { NextRequest, NextResponse } from "next/server";

const LOCALES = ["en", "hi", "pa"];
const BYPASS_PREFIXES = [
  "/api",
  "/admin",
  "/_next",
  "/images",
  "/favicon",
  "/robots.txt",
  "/sitemap.xml",
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (BYPASS_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
    const res = NextResponse.next();
    res.headers.set("x-nd-pathname", pathname);
    return res;
  }

  // Static files with extension
  if (/\.[a-zA-Z0-9]{2,8}$/.test(pathname)) {
    return NextResponse.next();
  }

  // Already has supported locale prefix (/en, /hi, /pa)
  // Note: Canonical URL metadata points /en/* to unprefixed /* without causing rewrite->redirect loops.
  const firstSegment = pathname.split("/")[1] ?? "";
  if (LOCALES.includes(firstSegment)) {
    const res = NextResponse.next();
    res.headers.set("x-nd-locale", firstSegment);
    res.headers.set("x-nd-pathname", pathname);
    return res;
  }

  // Default English rewrite cleanly to /en/... without changing visible URL
  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? "/en" : `/en${pathname}`;
  const res = NextResponse.rewrite(url);
  res.headers.set("x-nd-locale", "en");
  res.headers.set("x-nd-pathname", pathname);
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
