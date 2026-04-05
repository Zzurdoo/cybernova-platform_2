import { auth } from "@/auth";
import { NextResponse } from "next/server";
import { isAnyAdmin, isContentAdmin, isSuperAdmin } from "@/lib/rbac";

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const role = req.auth?.user?.role;
  const { pathname } = req.nextUrl;

  // ─── Admin Panel Routes ──────────────────────────────────────────────────
  if (pathname.startsWith("/core-panel")) {
    if (!isLoggedIn) {
      const loginUrl = new URL("/admin-login", req.nextUrl);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Any admin role can access the base panel
    if (!isAnyAdmin(role)) {
      // Log the attempt — middleware runs on edge, so we signal via header
      // The actual AuditLog write is handled in the RBAC guard inside Server Actions
      const response = NextResponse.redirect(new URL("/unauthorized", req.nextUrl));
      response.headers.set("x-blocked-role", role ?? "UNKNOWN");
      return response;
    }

    // SUPER_ADMIN-only sub-routes: user management & audit logs
    const superAdminOnlyPaths = [
      "/core-panel/users",
      "/core-panel/audit-logs",
      "/core-panel/roles",
    ];
    if (superAdminOnlyPaths.some((p) => pathname.startsWith(p))) {
      if (!isSuperAdmin(role)) {
        return NextResponse.redirect(new URL("/core-panel?error=insufficient_role", req.nextUrl));
      }
    }

    // CONTENT_ADMIN can access content routes but NOT user management
    const contentAdminPaths = [
      "/core-panel/courses",
      "/core-panel/modules",
      "/core-panel/labs",
      "/core-panel/quizzes",
      "/core-panel/blog",
    ];
    if (contentAdminPaths.some((p) => pathname.startsWith(p))) {
      if (!isContentAdmin(role)) {
        return NextResponse.redirect(new URL("/core-panel?error=content_access_denied", req.nextUrl));
      }
    }
  }

  // ─── Student Protected Routes ────────────────────────────────────────────
  const isProtectedStudentPath = (path: string) => {
    // Basic global protections
    if (path.startsWith("/dashboard") || 
        path.startsWith("/leaderboard") || 
        path.startsWith("/settings") || 
        path.startsWith("/forum")
    ) return true;

    // Specific protection for Learning Path modules/lessons
    // /learn -> Catalog (Public)
    // /learn/[slug] -> Landing Page (Public)
    // /learn/[slug]/[moduleId] -> Interactive Content (Protected)
    const segments = path.split("/").filter(Boolean);
    if (segments[0] === "learn" && segments.length > 2) return true;

    return false;
  };

  if (isProtectedStudentPath(pathname)) {
    if (!isLoggedIn) {
      const loginUrl = new URL("/login", req.nextUrl);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // ─── Prevent admins from accessing student-only pages ───────────────────
  // Admins should use their dedicated panel; keeps session blast radius minimal
  // EDIT: Commented out to allow admins to view the student dashboard for testing
  /*
  if (isLoggedIn && isSuperAdmin(role) && pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/core-panel", req.nextUrl));
  }
  */

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|unauthorized).*)"],
};
