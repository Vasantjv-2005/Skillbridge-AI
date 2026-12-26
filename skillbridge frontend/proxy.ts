import { NextResponse, type NextRequest } from "next/server";

import {
  DEVELOPMENT_DEMO_SESSION_COOKIE,
  REFRESH_TOKEN_COOKIE,
} from "@/constants/auth";
import { ROUTES } from "@/constants/routes";

export function proxy(request: NextRequest) {
  if (
    process.env.NODE_ENV === "development" &&
    request.cookies.has(DEVELOPMENT_DEMO_SESSION_COOKIE)
  ) {
    return NextResponse.next();
  }

  if (!request.cookies.has(REFRESH_TOKEN_COOKIE)) {
    return NextResponse.redirect(new URL(ROUTES.login, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/career-pathways/:path*",
    "/career-simulator/:path*",
    "/careers/:path*",
    "/design-system/:path*",
    "/learning-roadmap/:path*",
    "/onboarding/:path*",
    "/profile/:path*",
    "/resume/:path*",
    "/roadmap/:path*",
    "/saved-careers/:path*",
    "/settings/:path*",
    "/simulator/:path*",
    "/skill-gap/:path*",
    "/skills/:path*",
  ],
};
