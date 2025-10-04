import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { getSession } from "@/lib/auth"

export async function middleware(request: NextRequest) {
  const user = await getSession()

  // Protect dashboard routes - redirect to homepage if not authenticated
  if (request.nextUrl.pathname.startsWith("/dashboard")) {
    if (!user) {
      const redirectUrl = new URL("/", request.url)
      redirectUrl.searchParams.set("redirected", "access")
      redirectUrl.searchParams.set("from", request.nextUrl.pathname)
      return NextResponse.redirect(redirectUrl)
    }
  }

  // Protect onboarding routes - redirect to homepage if not authenticated
  if (request.nextUrl.pathname.startsWith("/onboarding")) {
    if (!user) {
      const redirectUrl = new URL("/", request.url)
      redirectUrl.searchParams.set("redirected", "auth")
      redirectUrl.searchParams.set("from", request.nextUrl.pathname)
      return NextResponse.redirect(redirectUrl)
    }
  }

  // Protect API routes that require authentication
  if (request.nextUrl.pathname.startsWith("/api/") &&
    !request.nextUrl.pathname.startsWith("/api/auth/")) {
    if (!user) {
      return NextResponse.json(
        {
          error: "Unauthorized access. Please login first.",
          code: "UNAUTHORIZED",
          redirectTo: "/"
        },
        { status: 401 }
      )
    }
  }

  // Redirect authenticated users away from auth pages to dashboard
  if (request.nextUrl.pathname.startsWith("/auth") && user) {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/onboarding/:path*",
    "/auth/:path*",
    "/api/:path*"
  ],
}
