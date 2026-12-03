import type { NextAuthConfig } from "next-auth";

// Lightweight config that is safe for proxy.ts (no bcrypt or database calls here).
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;

      // Everything under /dashboard is owner-only.
      if (nextUrl.pathname.startsWith("/dashboard")) {
        return isLoggedIn; // false sends the visitor to /login
      }

      // Already signed in? Skip the login page.
      if (isLoggedIn && nextUrl.pathname === "/login") {
        return Response.redirect(new URL("/dashboard/projects", nextUrl));
      }

      return true;
    },
  },
  providers: [], // added in auth.ts
} satisfies NextAuthConfig;
