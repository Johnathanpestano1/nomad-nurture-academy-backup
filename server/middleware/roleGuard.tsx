import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

/**
 * RBAC Middleware for role-based access control
 * Compatible with Next.js and Express-style NextRequest handling
 */
export async function roleGuard(
  request: NextRequest,
  requiredRole?: string,
): Promise<NextResponse | void> {
  try {
    // Get the token from the request using next-auth/jwt
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    });

    // If no token exists, redirect to signin
    if (!token) {
      return NextResponse.redirect(new URL("/auth/signin", request.url));
    }

    // If a specific role is required
    if (requiredRole) {
      // Special handling for parent role requirement
      if (requiredRole === "parent" && token.role !== "parent") {
        return NextResponse.redirect(new URL("/unauthorized", request.url));
      }

      // General role checking for other roles
      if (requiredRole !== "parent" && token.role !== requiredRole) {
        return NextResponse.redirect(new URL("/unauthorized", request.url));
      }
    }

    // If we reach here, the user is authenticated and authorized
    // Return nothing to allow the request to continue
    return;
  } catch (error) {
    console.error("Role guard error:", error);
    // On error, redirect to signin for safety
    return NextResponse.redirect(new URL("/auth/signin", request.url));
  }
}

// Export as default for convenience
export default roleGuard;
