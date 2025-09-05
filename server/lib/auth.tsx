import NextAuth from "next-auth";
import type { NextAuthConfig } from "next-auth";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "../db";
import { users, accounts, sessions, verificationTokens } from "../../shared/schema";
import { eq } from "drizzle-orm";
import * as client from "openid-client";
import memoize from "memoizee";

// Environment validation
if (!process.env.REPLIT_DOMAINS) {
  throw new Error("Environment variable REPLIT_DOMAINS not provided");
}

if (!process.env.REPL_ID) {
  throw new Error("Environment variable REPL_ID not provided");
}

// Memoized OIDC config discovery
const getOidcConfig = memoize(
  async () => {
    return await client.discovery(
      new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"),
      process.env.REPL_ID!
    );
  },
  { maxAge: 3600 * 1000 } // 1 hour
);

// NextAuth configuration
export const authConfig: NextAuthConfig = {
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }),

  providers: [
    {
      id: "replit-oidc",
      name: "Replit OIDC",
      type: "oidc",

      async client() {
        const config = await getOidcConfig();
        return config;
      },

      clientId: process.env.REPL_ID!,
      clientSecret: undefined, // OIDC doesn't require client secret for public clients

      issuer: process.env.ISSUER_URL ?? "https://replit.com/oidc",

      authorization: {
        params: {
          scope: "openid profile email",
          response_type: "code",
        },
      },

      profile(profile: any) {
        return {
          id: profile.sub,
          name: `${profile.first_name || ""} ${profile.last_name || ""}`.trim() || profile.email,
          email: profile.email,
          image: profile.picture || null,
        };
      },
    },
  ],

  session: {
    strategy: "database", // Use database sessions with Drizzle
    maxAge: 7 * 24 * 60 * 60, // 7 days
    updateAge: 24 * 60 * 60, // 24 hours
  },

  callbacks: {
    async signIn({ user, account, profile }) {
      // Additional validation if needed
      if (account?.provider === "replit-oidc") {
        // Verify the user is from allowed domains if needed
        if (process.env.REPLIT_DOMAINS) {
          const allowedDomains = process.env.REPLIT_DOMAINS.split(",");
          const userDomain = user.email?.split("@")[1];

          if (userDomain && !allowedDomains.some(domain => 
            userDomain.endsWith(domain.trim())
          )) {
            return false;
          }
        }
      }
      return true;
    },

    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
        // Add role from database user
        const dbUser = await db.query.users.findFirst({
          where: (users, { eq }) => eq(users.id, user.id),
        });

        if (dbUser) {
          (session.user as any).role = dbUser.role;
        }
      }
      return session;
    },

    async jwt({ token, user, account }) {
      if (user) {
        (token as any).role = (user as any).role;
      }
      return token;
    },
  },

  pages: {
    signIn: "/auth/signin",
    signOut: "/auth/signout",
    error: "/auth/error",
  },

  events: {
    async signIn({ user, account, profile, isNewUser }) {
      if (isNewUser && account?.provider === "replit-oidc") {
        // Set default role for new users
        await db
          .update(users)
          .set({ role: "parent" })
          .where(eq(users.id, user.id!));
      }
    },
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);

// Helper function to get current user session
export async function getCurrentUser() {
  const session = await auth();
  return session?.user;
}

// Helper function to require authentication
export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Authentication required");
  }
  return user;
}

// Helper function to require specific role
export async function requireRole(role: string) {
  const user = await requireAuth();
  if ((user as any).role !== role) {
    throw new Error(`Role ${role} required`);
  }
  return user;
}

// Middleware helper for Express routes
export function withAuth(handler: Function) {
  return async (req: any, res: any, next: any) => {
    try {
      const user = await getCurrentUser();
      if (!user) {
        return res.status(401).json({ error: "Authentication required" });
      }
      req.user = user;
      return handler(req, res, next);
    } catch (error) {
      return res.status(401).json({ error: "Authentication failed" });
    }
  };
}

// Middleware helper for specific roles
export function withRole(role: string) {
  return (handler: Function) => {
    return async (req: any, res: any, next: any) => {
      try {
        const user = await requireRole(role);
        req.user = user;
        return handler(req, res, next);
      } catch (error) {
        return res.status(403).json({ error: "Insufficient permissions" });
      }
    };
  };
}

export default authConfig;