import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const pathname = req.nextUrl.pathname;

    if (pathname.startsWith("/admin")) {
      if (token?.role !== "ADMIN") {
        return NextResponse.redirect(new URL("/login?error=AccessDenied", req.url));
      }
    }

    if (
      pathname.startsWith("/dashboard") ||
      pathname.startsWith("/favorites") ||
      pathname.startsWith("/pins") ||
      pathname.startsWith("/profile") ||
      pathname.startsWith("/community")
    ) {
      if (!token) {
        return NextResponse.redirect(new URL("/login", req.url));
      }
    }

    if (pathname.startsWith("/login") || pathname.startsWith("/register")) {
      if (token) {
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const pathname = req.nextUrl.pathname;

        if (pathname.startsWith("/admin")) {
          return token?.role === "ADMIN";
        }

        if (
          pathname.startsWith("/dashboard") ||
          pathname.startsWith("/favorites") ||
          pathname.startsWith("/pins") ||
          pathname.startsWith("/profile") ||
          pathname.startsWith("/community")
        ) {
          return !!token;
        }

        return true;
      },
    },
  }
);

export const config = {
  matcher: [
    "/admin/:path*",
    "/dashboard/:path*",
    "/favorites/:path*",
    "/pins/:path*",
    "/profile/:path*",
    "/community/:path*",
    "/login",
    "/register",
  ],
};
