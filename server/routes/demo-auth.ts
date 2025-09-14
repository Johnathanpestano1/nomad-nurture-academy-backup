import { Router } from "express";
import { storage } from "../storage";
import { notifyNewSubscription } from "../services/slack";

const router = Router();

// Demo authentication endpoints for development
router.get("/demo-login", async (req: any, res) => {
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