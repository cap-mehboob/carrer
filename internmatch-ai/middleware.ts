import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const COOKIE = "internmatch_token";

const protectedPrefixes = [
  "/dashboard",
  "/profile",
  "/skill-alignment",
  "/internships",
  "/professor-posts",
  "/resume",
  "/progress",
];

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s) {
    return new TextEncoder().encode("dev-only-change-in-production-min-32-chars!!");
  }
  return new TextEncoder().encode(s);
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (!protectedPrefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return NextResponse.next();
  }

  const token = req.cookies.get(COOKIE)?.value;
  if (!token) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  try {
    await jwtVerify(token, secret());
    return NextResponse.next();
  } catch {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    const res = NextResponse.redirect(url);
    res.cookies.set(COOKIE, "", { path: "/", maxAge: 0 });
    return res;
  }
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/profile/:path*",
    "/skill-alignment/:path*",
    "/internships/:path*",
    "/professor-posts/:path*",
    "/resume/:path*",
    "/progress/:path*",
  ],
};
