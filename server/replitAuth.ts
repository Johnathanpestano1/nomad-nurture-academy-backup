import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";

import passport from "passport";
import session from "express-session";
import type { Express, RequestHandler, Request } from "express";
import memoize from "memoizee";
import MemoryStore from "memorystore";
import { RedisStore } from "connect-redis";
import { Redis } from "ioredis";
import { storage } from "./storage";

// Environment check moved to setupAuth function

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
  const sessionTtlSeconds = Math.floor(sessionTtl / 1000); // Convert to seconds for Redis
  
  let sessionStore;
  
  if (process.env.NODE_ENV === 'production' && process.env.REDIS_URL) {
    // Production: Use Redis session store
    console.log('🔧 Configuring Redis session store for production');
    
    const redisClient = new Redis(process.env.REDIS_URL, {
      // Enable TLS for production Redis
      tls: process.env.REDIS_URL.startsWith('rediss://') ? {} : undefined,
      // Connection retry configuration
      retryDelayOnFailover: 100,
      maxRetriesPerRequest: 3,
      // Connection timeout
      connectTimeout: 10000,
      // Graceful error handling
      lazyConnect: true,
    });
    
    // Redis connection event handlers
    redisClient.on('connect', () => console.log('✅ Redis session store connected'));
    redisClient.on('error', (err) => {
      console.error('❌ Redis session store error:', err.message);
      // In production, this is critical - we want to know about Redis issues
    });
    redisClient.on('reconnecting', () => console.log('🔄 Redis session store reconnecting...'));
    
    sessionStore = new RedisStore({
      client: redisClient,
      prefix: 'nna:sess:',
      ttl: sessionTtlSeconds, // TTL in seconds
    });
    
    console.log('🎯 Redis session store configured with TTL:', sessionTtlSeconds, 'seconds');
  } else {
    // Development/Test: Use memory store fallback
    console.log('🧠 Using memory session store for development');
    
    const MemoryStoreClass = MemoryStore(session);
    sessionStore = new MemoryStoreClass({
      checkPeriod: sessionTtl, // prune expired entries every week
    });
  }
  
  return session({
    secret: process.env.SESSION_SECRET || (process.env.NODE_ENV === 'production' ? (() => { throw new Error('SESSION_SECRET required in production'); })() : 'dev-only-session-secret'),
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'lax' : 'lax',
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

// Enhanced TypeScript interfaces for authentication
export interface AuthenticatedUser {
  claims: {
    sub: string;
    email: string;
    first_name?: string;
    last_name?: string;
    exp?: number;
  };
  access_token?: string;
  refresh_token?: string;
  expires_at?: number;
}

export interface AuthenticatedRequest extends Request {
  user: AuthenticatedUser;
}

// Helper function to safely get user ID from authenticated request
export function getUserId(req: Request): string {
  const user = req.user as AuthenticatedUser;
  if (!user?.claims?.sub) {
    throw new Error('User not authenticated or missing claims');
  }
  return user.claims.sub;
}

// Helper function to check if user is authenticated (type guard)
export function isUserAuthenticated(req: Request): req is AuthenticatedRequest {
  const user = req.user as any;
  return req.isAuthenticated() && user?.claims?.sub;
}

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());

  // Environment check - allow demo auth in dev/test if REPLIT_DOMAINS missing
  if (!process.env.REPLIT_DOMAINS) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error("Environment variable REPLIT_DOMAINS not provided for production");
    }
    console.log('🎭 Demo auth routes enabled for development environment');
    // Skip OIDC setup, only use demo auth for development
    return setupDemoAuthRoutes(app);
  }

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

  // Enhanced session serialization with better error handling
  passport.serializeUser((user: Express.User, cb) => {
    console.log('🔄 Serializing user:', {
      sub: (user as any)?.claims?.sub,
      hasExpiresAt: !!(user as any)?.expires_at
    });
    cb(null, user);
  });
  
  passport.deserializeUser((user: Express.User, cb) => {
    console.log('🔄 Deserializing user:', {
      sub: (user as any)?.claims?.sub,
      hasExpiresAt: !!(user as any)?.expires_at,
      isDemo: (user as any)?.claims?.sub === 'demo-user-123'
    });
    cb(null, user);
  });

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

function setupDemoAuthRoutes(app: Express) {
  // Demo login endpoint for development and testing - returns JSON, not redirect
  app.get("/api/auth/demo-login", (req, res) => {
    if (process.env.NODE_ENV === 'production') {
      return res.status(404).json({ message: "Not found" });
    }
    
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
      if (err) {
        console.error('Demo login failed:', err);
        return res.status(500).json({ message: "Demo login failed" });
      }
      // Return JSON response for tests to capture session cookie
      res.json({ success: true, user: { sub: demoUser.claims.sub, email: demoUser.claims.email } });
    });
  });
  
  // Keep existing /api/login route that redirects for browser users  
  app.get("/api/login", (req, res) => {
    if (process.env.NODE_ENV === 'production') {
      return res.status(404).json({ message: "Not found" });
    }
    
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
      if (err) return res.status(500).json({ message: "Demo login failed" });
      res.redirect('/');
    });
  });
  
  app.get("/api/logout", (req, res) => {
    req.logout(() => {
      res.redirect('/');
    });
  });
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  const user = req.user as any;

  // Enhanced logging for debugging session issues (sensitive data redacted)
  console.log('🔍 Authentication check:', {
    isAuthenticated: req.isAuthenticated(),
    hasUser: !!user,
    userType: user?.claims?.sub ? '[REDACTED]' : 'unknown',
    sessionId: (req.session as any)?.id ? '[REDACTED]' : 'none',
    url: req.url
  });

  if (!req.isAuthenticated() || !user) {
    console.log('❌ Authentication failed: no authenticated user or missing user object');
    return res.status(401).json({ message: "Unauthorized" });
  }

  // For demo users (development), check expires_at
  if (user.claims?.sub === "demo-user-123") {
    const now = Math.floor(Date.now() / 1000);
    console.log('🎭 Demo user authentication check:', {
      now,
      expires_at: user.expires_at,
      isValid: user.expires_at && now <= user.expires_at
    });
    
    if (user.expires_at && now <= user.expires_at) {
      console.log('✅ Demo user session valid');
      return next();
    } else {
      console.log('❌ Demo session expired or invalid');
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
