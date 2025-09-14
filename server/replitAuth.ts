import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";

import passport from "passport";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import memoize from "memoizee";
import MemoryStore from "memorystore";
import { storage } from "./storage";

if (!process.env.REPLIT_DOMAINS) {
  throw new Error("Environment variable REPLIT_DOMAINS not provided");
}

const getOidcConfig = memoize(
  async () => {
    return await client.discovery(
      new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"),
      process.env.REPL_ID!
    );
  },
  { maxAge: 3600 * 1000 }
);

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const MemoryStoreClass = MemoryStore(session);
  const sessionStore = new MemoryStoreClass({
    checkPeriod: sessionTtl, // prune expired entries every 24h
  });
  
  return session({
    secret: process.env.SESSION_SECRET || 'fallback-secret-for-development',
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false, // Set to false for development
      maxAge: sessionTtl,
    },
  });
}

function updateUserSession(
  user: any,
  tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers
) {
  user.claims = tokens.claims();
  user.access_token = tokens.access_token;
  user.refresh_token = tokens.refresh_token;
  user.expires_at = user.claims?.exp;
}

async function upsertUser(
  claims: any,
) {
  try {
    await storage.upsertUser({
      id: claims["sub"],
      email: claims["email"],
      name: `${claims["first_name"] || ""} ${claims["last_name"] || ""}`.trim() || claims["email"],
      role: "parent",
    });
  } catch (error) {
    console.error("Error upserting user:", error);
    // Continue without failing - user auth will still work
  }
}

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());

  const config = await getOidcConfig();

  const verify: VerifyFunction = async (
    tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers,
    verified: passport.AuthenticateCallback
  ) => {
    const user = {};
    updateUserSession(user, tokens);
    await upsertUser(tokens.claims());
    verified(null, user);
  };

  for (const domain of process.env
    .REPLIT_DOMAINS!.split(",")) {
    const strategy = new Strategy(
      {
        name: `replitauth:${domain}`,
        config,
        scope: "openid email profile offline_access",
        callbackURL: `https://${domain}/api/callback`,
      },
      verify,
    );
    passport.use(strategy);
  }

  passport.serializeUser((user: Express.User, cb) => cb(null, user));
  passport.deserializeUser((user: Express.User, cb) => cb(null, user));

  app.get("/api/login", (req, res, next) => {
    // Check if this is a development environment with auth issues
    if (process.env.NODE_ENV === 'development') {
      try {
        passport.authenticate(`replitauth:${req.hostname}`, {
          prompt: "login consent",
          scope: ["openid", "email", "profile", "offline_access"],
        })(req, res, next);
      } catch (error: any) {
        console.log("Replit auth failed, using demo mode:", error.message);
        // Fallback to demo authentication with proper structure
        const demoUser = {
          claims: {
            sub: "demo-user-123",
            email: "demo@example.com",
            first_name: "Demo",
            last_name: "User",
            exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
          },
          expires_at: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
        };
        req.login(demoUser, (err) => {
          if (err) return next(err);
          res.redirect('/');
        });
      }
    } else {
      passport.authenticate(`replitauth:${req.hostname}`, {
        prompt: "login consent",
        scope: ["openid", "email", "profile", "offline_access"],
      })(req, res, next);
    }
  });

  app.get("/api/callback", (req, res, next) => {
    passport.authenticate(`replitauth:${req.hostname}`, {
      successReturnToOrRedirect: "/",
      failureRedirect: "/api/login",
    })(req, res, (authErr: any) => {
      if (authErr) {
        return next(authErr);
      }
      
      // Check if user selected Explorer plan during auth flow
      const selectedPlan = (req.session as any)?.selectedPlan;
      
      // If user selected Explorer (free) plan, create subscription and redirect to onboarding
      if (selectedPlan === 'explorer') {
        // Clear the session storage flag
        if (req.session) {
          delete (req.session as any).selectedPlan;
        }
        
        // Redirect directly to onboarding - the PostSubscriptionOnboarding will handle free subscription creation
        res.redirect('/onboarding/subscription');
        return;
      }
      
      // Default redirect for other cases
      res.redirect('/');
    });
  });

  app.get("/api/logout", (req, res) => {
    req.logout(() => {
      res.redirect(
        client.buildEndSessionUrl(config, {
          client_id: process.env.REPL_ID!,
          post_logout_redirect_uri: `${req.protocol}://${req.hostname}`,
        }).href
      );
    });
  });
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  const user = req.user as any;

  if (!req.isAuthenticated() || !user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  // For demo users (development), check expires_at
  if (user.claims?.sub === "demo-user-123") {
    const now = Math.floor(Date.now() / 1000);
    if (user.expires_at && now <= user.expires_at) {
      return next();
    } else {
      return res.status(401).json({ message: "Demo session expired" });
    }
  }

  // For real users, check token expiration
  if (!user.expires_at) {
    return res.status(401).json({ message: "No expiration time found" });
  }

  const now = Math.floor(Date.now() / 1000);
  if (now <= user.expires_at) {
    return next();
  }

  const refreshToken = user.refresh_token;
  if (!refreshToken) {
    res.status(401).json({ message: "Refresh token missing" });
    return;
  }

  try {
    const config = await getOidcConfig();
    const tokenResponse = await client.refreshTokenGrant(config, refreshToken);
    updateUserSession(user, tokenResponse);
    return next();
  } catch (error) {
    console.error("Token refresh failed:", error);
    res.status(401).json({ message: "Token refresh failed" });
    return;
  }
};
