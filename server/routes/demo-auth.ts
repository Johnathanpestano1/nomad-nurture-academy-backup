import { Router } from "express";
import { storage } from "../storage";
import { notifyNewSubscription } from "../services/slack";

const router = Router();

// Demo authentication endpoints for development
router.get("/demo-login", async (req: any, res) => {
  try {
    console.log("🎭 Starting bulletproof demo authentication");
    console.log("Session available:", !!req.session);
    console.log("Request headers:", JSON.stringify(req.headers, null, 2));

    // Create demo user data
    const demoUser = {
      claims: {
        sub: "demo-user-123",
        email: "demo@nomadnurture.com",
        first_name: "Demo",
        last_name: "User"
      },
      expires_at: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
    };

    console.log("Demo user created:", demoUser);

    // Try to set session data
    if (req.session) {
      console.log("Setting session data...");
      req.session.passport = { user: demoUser };
      req.user = demoUser;
      
      console.log("✅ Demo session set - checking...");
      console.log("req.user after setting:", req.user);
      console.log("req.session.passport after setting:", req.session.passport);
      
      // Skip Slack notification to avoid errors
      console.log("Skipping Slack notification for now");
      
      // Redirect to onboarding for proper user flow
      console.log("✅ Redirecting to onboarding...");
      res.redirect('/onboarding/subscription');
      
    } else {
      console.error("❌ No session middleware available");
      // Return success and redirect even without session middleware
      console.log("⚠️ Session middleware not available, but redirecting anyway");
      res.redirect('/onboarding/subscription');
    }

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