import { NextResponse, type NextRequest } from "next/server";

// HTTPS forcé en production (en plus de l'en-tête HSTS défini dans next.config.mjs).
export function middleware(req: NextRequest) {
  if (process.env.NODE_ENV === "production" && req.headers.get("x-forwarded-proto") === "http") {
    const u = req.nextUrl.clone();
    u.protocol = "https:";
    return NextResponse.redirect(u, 308);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next/static|_next/image|.*\\..*).*)"] };
