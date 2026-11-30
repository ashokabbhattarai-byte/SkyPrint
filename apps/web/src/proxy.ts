import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_COOKIE_NAME, verifyAdminToken } from "@/lib/serverAuth";

/** Only safe relative /admin… paths are accepted as `next` redirect targets. */
function isSafeNextParam(next: string | null): boolean {
  if (!next) return false;
  // Must start with /admin to prevent open redirect to external origins.
  return /^\/admin(\/|$)/.test(next);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const user = await verifyAdminToken(token);

  if (pathname === "/admin/login") {
    if (user) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return NextResponse.next();
  }

  if (!user) {
    const loginUrl = new URL("/admin/login", request.url);
    const rawNext = request.nextUrl.searchParams.get("next");
    // Preserve ?next= only for safe relative /admin… paths; drop everything else.
    if (isSafeNextParam(rawNext)) {
      loginUrl.searchParams.set("next", rawNext!);
    } else {
      loginUrl.searchParams.set("next", pathname);
    }
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
