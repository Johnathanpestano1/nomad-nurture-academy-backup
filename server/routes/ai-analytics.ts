import { Router } from "express";
import { intelligentAiService } from "../services/ai-service.js";
import { storage } from "../storage";

const router = Router();

// Get AI analytics for parent dashboard
router.get("/analytics", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const userId = req.user.claims.sub;
    const { timeRange = "month" } = req.query;

    // Initialize AI service if not already done
    if (!intelligentAiService.initialized) {
      await intelligentAiService.initialize();
    }

    // Get analytics data
    const analytics = await intelligentAiService.getAnalytics(userId, timeRange as string);
    
    if (!analytics) {
      return res.status(500).json({ error: "Failed to fetch analytics" });
    }

    res.json({
      success: true,
      data: analytics,
    });

  } catch (error) {
    console.error("Error fetching AI analytics:", error);
    res.status(500).json({ 
      error: "Failed to fetch analytics",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Get usage summary for a specific child
router.get("/analytics/child/:childId", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { childId } = req.params;
    const { timeRange = "month" } = req.query;

    // Verify child belongs to authenticated user
    const child = await storage.getChild(childId);
    if (!child || child.parentId !== req.user.claims.sub) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Get time range
    const getTimeRange = (range: string) => {
      const now = new Date();
      switch (range) {
        case 'day':
          return { start: new Date(now.getFullYear(), now.getMonth(), now.getDate()), end: now };
        case 'week':
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          return { start: weekAgo, end: now };
        case 'month':
          return { start: new Date(now.getFullYear(), now.getMonth(), 1), end: now };
        default:
          return { start: new Date(now.getFullYear(), now.getMonth(), 1), end: now };
      }
    };

    const usage = await storage.getAiUsage(childId, getTimeRange(timeRange as string));
    const stats = await storage.getAiUsageStats(childId);

    // Group usage by interaction type
    const byInteractionType = usage.reduce((groups: any, item) => {
      const type = item.interactionType;
      if (!groups[type]) {
        groups[type] = { count: 0, tokens: 0, cost: 0 };
      }
      groups[type].count += 1;
      groups[type].tokens += item.totalTokens || 0;
      groups[type].cost += parseFloat(item.cost?.toString() || "0");
      return groups;
    }, {});

    // Group usage by model
    const byModel = usage.reduce((groups: any, item) => {
      const model = item.model;
      if (!groups[model]) {
        groups[model] = { count: 0, tokens: 0, cost: 0 };
      }
      groups[model].count += 1;
      groups[model].tokens += item.totalTokens || 0;
      groups[model].cost += parseFloat(item.cost?.toString() || "0");
      return groups;
    }, {});

    res.json({
      success: true,
      data: {
        child: { id: childId, name: child.name },
        stats,
        usage,
        byInteractionType,
        byModel,
        timeRange: timeRange as string,
      },
    });

  } catch (error) {
    console.error("Error fetching child analytics:", error);
    res.status(500).json({ 
      error: "Failed to fetch child analytics",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Get conversation summaries (mock for now)
router.get("/conversations/:childId", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { childId } = req.params;
    const { limit = 10 } = req.query;

    // Verify child belongs to authenticated user
    const child = await storage.getChild(childId);
    if (!child || child.parentId !== req.user.claims.sub) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Get recent AI usage for this child
    const usage = await storage.getAiUsage(childId);
    
    // Create conversation summaries from recent interactions
    const conversations = usage
      .filter(u => u.success && u.interactionType)
      .slice(0, parseInt(limit as string))
      .map(u => ({
        id: u.id,
        timestamp: u.createdAt,
        interactionType: u.interactionType,
        model: u.model,
        provider: u.provider,
        tokens: u.totalTokens,
        cost: parseFloat(u.cost?.toString() || "0"),
        subject: u.metadata?.subject || "General",
        summary: this.generateConversationSummary(u.interactionType, u.metadata),
      }));

    res.json({
      success: true,
      data: {
        conversations,
        total: usage.length,
      },
    });

  } catch (error) {
    console.error("Error fetching conversations:", error);
    res.status(500).json({ 
      error: "Failed to fetch conversations",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Helper function to generate conversation summaries
function generateConversationSummary(interactionType: string, metadata: any) {
  switch (interactionType) {
    case 'text_tutoring':
      return `AI tutoring session on ${metadata?.subject || 'general topics'}`;
    case 'voice_interactions':
      return `Voice chat about ${metadata?.subject || 'learning activities'}`;
    case 'assessments':
      return `Assessment generation for ${metadata?.subject || 'various subjects'}`;
    case 'feedback':
      return `AI feedback on ${metadata?.subject || 'student work'}`;
    default:
      return `AI interaction about ${metadata?.subject || 'learning'}`;
  }
}

// Get tier limits and upgrade recommendations
router.get("/tier-status", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const userId = req.user.claims.sub;

    // Initialize AI service if not already done
    if (!intelligentAiService.initialized) {
      await intelligentAiService.initialize();
    }

    const tierStatus = await intelligentAiService.getTierStatus(userId);

    res.json({
      success: true,
      data: tierStatus,
    });

  } catch (error) {
    console.error("Error fetching tier status:", error);
    res.status(500).json({ 
      error: "Failed to fetch tier status",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Test different AI interaction types
router.post("/test/:interactionType", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { interactionType } = req.params;
    const { childId, content } = req.body;

    // Verify child belongs to authenticated user
    const child = await storage.getChild(childId);
    if (!child || child.parentId !== req.user.claims.sub) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Initialize AI service if not already done
    if (!intelligentAiService.initialized) {
      await intelligentAiService.initialize();
    }

    let result;
    const userId = req.user.claims.sub;

    switch (interactionType) {
      case 'text_tutoring':
        result = await intelligentAiService.generateTextTutoring(
          childId, 
          userId, 
          "Mathematics", 
          content || "Explain basic addition"
        );
        break;
      
      case 'voice_interactions':
        result = await intelligentAiService.processVoiceInteraction(
          childId, 
          userId, 
          content || "Hello, can you help me learn?"
        );
        break;
      
      case 'assessments':
        result = await intelligentAiService.generateAssessment(
          childId, 
          userId, 
          "Mathematics", 
          "8-10", 
          ["Addition", "Subtraction"]
        );
        break;
      
      case 'feedback':
        result = await intelligentAiService.provideFeedback(
          childId, 
          userId, 
          content || "2 + 2 = 5"
        );
        break;
      
      default:
        return res.status(400).json({ error: "Invalid interaction type" });
    }

    res.json({
      success: true,
      data: result,
    });

  } catch (error) {
    console.error(`Error testing ${req.params.interactionType}:`, error);
    res.status(500).json({ 
      error: `Failed to test ${req.params.interactionType}`,
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

export default router;