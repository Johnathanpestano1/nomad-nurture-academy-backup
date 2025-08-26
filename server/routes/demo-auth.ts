import { Router } from "express";
import { storage } from "../storage";

const router = Router();

// Demo authentication endpoints for development
router.get("/demo-login", async (req: any, res) => {
  try {
    // Skip database operations and create session directly
    console.log("🎭 Starting demo authentication (no database required)");

    // Simulate successful login
    req.login({
      claims: {
        sub: "demo-user-123",
        email: "demo@nomadnurture.com",
        first_name: "Demo",
        last_name: "User"
      },
      expires_at: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
    }, (err: any) => {
      if (err) {
        console.error("Demo login error:", err);
        return res.status(500).json({ error: "Failed to create demo session" });
      }
      
      console.log("✅ Demo login successful - redirecting to dashboard");
      res.redirect('/dashboard');
    });

  } catch (error) {
    console.error("Demo auth error:", error);
    res.status(500).json({ error: "Demo authentication failed" });
  }
});

router.get("/demo-logout", (req, res) => {
  req.logout(() => {
    res.redirect('/');
  });
});

export default router;