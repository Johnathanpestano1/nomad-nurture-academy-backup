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

    // Use proper passport login to establish session
    req.login(demoUser, (err: any) => {
      if (err) {
        console.error("❌ Demo login error:", err);
        return res.status(500).json({ error: "Failed to create demo session", details: err.message });
      }
      
      console.log("✅ Demo session successfully created using passport");
      console.log("req.user after login:", req.user);
      console.log("req.isAuthenticated():", req.isAuthenticated());
      
      // Skip Slack notification to avoid errors
      console.log("Skipping Slack notification for now");
      
      // Redirect to onboarding for proper user flow
      console.log("✅ Redirecting to onboarding...");
      res.redirect('/onboarding/subscription');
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