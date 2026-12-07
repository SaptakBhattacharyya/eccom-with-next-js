import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Attaches the validated request path + search string as `x-pathname`
 * so server layout auth guards can redirect guests back to the exact URL
 * (e.g. `/checkout`, `/orders`, `/admin/orders`) after login.
 */
export function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  const pathWithSearch = `${request.nextUrl.pathname}${request.nextUrl.search}`;
  requestHeaders.set("x-pathname", pathWithSearch);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    "/checkout",
    "/account/:path*",
    "/orders/:path*",
    "/profile/:path*",
    "/wishlist/:path*",
    "/admin/:path*",
  ],
};
