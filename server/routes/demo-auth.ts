import { Router } from "express";
import { storage } from "../storage";
import { notifyNewSubscription } from "../services/slack";

const router = Router();

// Production safety middleware - disable demo auth in production
// TEMPORARY: Allowing demo auth for MVP testing until Replit Auth is properly configured
const checkDevelopmentOnly = (req: any, res: any, next: any) => {
  // Only block demo auth if explicitly in production mode AND Replit Auth is configured
  const isStrictProduction = process.env.NODE_ENV === 'production' && process.env.REPLIT_DOMAINS;
  
  if (isStrictProduction) {
    console.warn('🚫 Demo authentication blocked - Replit Auth is configured');
    return res.status(403).json({ 
      error: 'DEMO_AUTH_DISABLED',
      message: 'Demo authentication is not available when Replit Auth is configured' 
    });
  }
  
  console.log('✅ Demo authentication allowed for testing (NODE_ENV:', process.env.NODE_ENV, ', REPLIT_DOMAINS:', process.env.REPLIT_DOMAINS ? 'configured' : 'not configured', ')');
  next();
};

// Demo authentication POST endpoint for frontend API calls
router.post("/demo-login", checkDevelopmentOnly, async (req: any, res) => {
  try {
    console.log("🎭 Starting JSON demo authentication (POST)");
    console.log("Session available:", !!req.session);

    const demoUser = {
      claims: {
        sub: "demo-user-123",
        email: "demo@nomadnurture.com", 
        first_name: "Demo",
        last_name: "User",
        exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60)
      },
      expires_at: Math.floor(Date.now() / 1000) + (24 * 60 * 60),
      access_token: "demo-access-token",
      refresh_token: "demo-refresh-token"
    };

    // Use passport login to establish session
    req.login(demoUser, (err: any) => {
      if (err) {
        console.error("❌ Demo POST login error:", err);
        return res.status(500).json({ error: "Failed to create demo session" });
      }
      
      console.log("✅ Demo session successfully created (JSON response)");
      console.log("req.isAuthenticated():", req.isAuthenticated());
      
      // Save session and return JSON response
      req.session.save((saveErr: any) => {
        if (saveErr) {
          console.error('Session save error:', saveErr);
        }
        
        // Return JSON success response for frontend
        res.json({
          success: true,
          message: "Demo authentication successful",
          user: {
            sub: demoUser.claims.sub,
            email: demoUser.claims.email,
            first_name: demoUser.claims.first_name,
            last_name: demoUser.claims.last_name
          }
        });
      });
    });
  } catch (error: any) {
    console.error("❌ Demo POST auth error:", error);
    res.status(500).json({ 
      error: "Demo authentication failed", 
      details: error.message
    });
  }
});

// Demo authentication GET endpoint for browser redirects (legacy)
router.get("/demo-login", checkDevelopmentOnly, async (req: any, res) => {
  try {
    console.log("🎭 Starting enhanced demo authentication");
    console.log("Session available:", !!req.session);
    console.log("Session ID:", (req.session as any)?.id);

    // Create demo user data with proper structure to match real auth
    const demoUser = {
      claims: {
        sub: "demo-user-123",
        email: "demo@nomadnurture.com",
        first_name: "Demo",
        last_name: "User",
        exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // Expiration in claims
      },
      expires_at: Math.floor(Date.now() / 1000) + (24 * 60 * 60), // 24 hours
      access_token: "demo-access-token",
      refresh_token: "demo-refresh-token"
    };

    console.log("Demo user created:", {
      sub: demoUser.claims.sub,
      email: demoUser.claims.email,
      expires_at: demoUser.expires_at,
      exp: demoUser.claims.exp
    });

    // Ensure session is properly initialized before login
    if (req.session) {
      try {
        await new Promise<void>((resolve, reject) => {
          req.session.save((err: any) => {
            if (err) {
              console.error('Pre-login session save error:', err);
              reject(err);
            } else {
              console.log('✅ Pre-login session saved successfully');
              resolve();
            }
          });
        });
      } catch (sessionError) {
        console.warn('Session save warning (continuing):', sessionError);
      }
    }

    // Use proper passport login to establish session
    req.login(demoUser, (err: any) => {
      if (err) {
        console.error("❌ Demo login error:", err);
        return res.status(500).json({ error: "Failed to create demo session", details: err.message });
      }
      
      console.log("✅ Demo session successfully created using passport");
      console.log("req.user after login:", {
        sub: (req.user as any)?.claims?.sub,
        expires_at: (req.user as any)?.expires_at,
        hasAccessToken: !!(req.user as any)?.access_token
      });
      console.log("req.isAuthenticated():", req.isAuthenticated());
      
      // Force session save again after login to ensure persistence
      req.session.save((saveErr: any) => {
        if (saveErr) {
          console.error('Post-login session save error:', saveErr);
        } else {
          console.log('✅ Post-login session saved and persisted');
        }
        
        // Redirect to onboarding for proper user flow
        console.log("✅ Redirecting to onboarding...");
        res.redirect('/onboarding/subscription');
      });
    });

  } catch (error: any) {
    console.error("❌ Demo auth error:", error);
    console.error("Error stack:", error.stack);
    res.status(500).json({ 
      error: "Demo authentication failed", 
      details: error.message,
      stack: error.stack 
    });
  }
});

router.get("/demo-logout", (req, res) => {
  try {
    // Clear session manually
    if (req.session) {
      req.session.destroy((err: any) => {
        if (err) {
          console.error("Session destroy error:", err);
        }
        res.clearCookie('connect.sid'); // Clear session cookie
        res.redirect('/');
      });
    } else {
      res.redirect('/');
    }
  } catch (error) {
    console.error("Demo logout error:", error);
    res.redirect('/');
  }
});

export default router;