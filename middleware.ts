import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  // Get the current session
  const session = await auth();
  
  // If user is not authenticated, allow them to access sign-in/up pages
  if (!session?.user) {
    // Allow access to sign-in, sign-up, and public pages
    if (
      request.nextUrl.pathname.startsWith('/sign-in') || 
      request.nextUrl.pathname.startsWith('/sign-up') ||
      request.nextUrl.pathname === '/' ||
      request.nextUrl.pathname.startsWith('/api/auth')
    ) {
      return NextResponse.next();
    }
    
    // Redirect unauthenticated users to sign-in
    return NextResponse.redirect(new URL('/sign-in', request.url));
  }
  
  // If user is authenticated but doesn't have initial data, redirect to onboarding
  if (session?.user) {
    // Check if this is the onboarding page or dashboard (after onboarding)
    if (
      request.nextUrl.pathname.startsWith('/onboarding') ||
      request.nextUrl.pathname.startsWith('/dashboard')
    ) {
      // We would normally check if user has completed onboarding
      // For now, we'll skip the onboarding check and let users access dashboard directly
      return NextResponse.next();
    }
  }
  
  return NextResponse.next();
}

// Define which paths the middleware should run on
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};