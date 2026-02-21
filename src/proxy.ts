import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Public routes — kein Auth nötig
  if (pathname === "/" || pathname.startsWith("/api/auth")) {
    return NextResponse.next()
  }

  // Dev-Bypass: Ohne Logto-Credentials alles durchlassen
  if (!process.env.LOGTO_APP_ID) {
    return NextResponse.next()
  }

  // Protected routes: Session-Cookie prüfen
  // Cookie-Name ist `logto_${appId}` bei @logto/next
  const cookieName = `logto_${process.env.LOGTO_APP_ID}`
  const hasSession = request.cookies.has(cookieName)

  if (!hasSession) {
    return NextResponse.redirect(new URL("/api/auth/sign-in", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/).*)"],
}
